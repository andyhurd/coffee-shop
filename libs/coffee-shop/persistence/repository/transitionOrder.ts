import type {
  Order,
  OrderStatus,
  RecipeLineItem,
  TransitionOrderInput,
} from "@coffee-shop/api/domain";

import { NotFoundError } from "./errors/notFoundError";
import { notify } from "./events";
import {
  type OrderLineRow,
  type OrderRow,
  type RecipeLineRow,
  mapOrderLineRowToLine,
  mapOrderRowToOrder,
  mapRecipeLineRowToItem,
} from "./mappers";
import { getDb, runInTransaction } from "../db";

const VALID_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["preparing", "cancelled"],
  preparing: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

interface ReservationRow {
  inventory_item_id: string;
  reserved_qty: number;
}

export const transitionOrder = async (
  id: string,
  input: TransitionOrderInput,
): Promise<Order> => {
  const db = getDb();

  return runInTransaction(db, (tx, onCommit) => {
    const orderRow = tx
      .prepare(
        `SELECT id, customer_name, status, total_cents, created_at
         FROM orders
         WHERE id = ?`,
      )
      .get(id) as OrderRow | undefined;

    if (!orderRow) {
      throw new NotFoundError(`Order "${id}" not found`, id);
    }

    const allowedNext = VALID_TRANSITIONS[orderRow.status];
    if (!allowedNext.includes(input.nextStatus)) {
      throw new Error(
        `Cannot transition order "${id}" from "${orderRow.status}" to "${input.nextStatus}"`,
      );
    }

    if (orderRow.status === "pending" && input.nextStatus === "preparing") {
      const reservations = tx
        .prepare(
          `SELECT inventory_item_id, reserved_qty
           FROM order_reservations
           WHERE order_id = ?`,
        )
        .all(id) as ReservationRow[];

      const commitStmt = tx.prepare(
        `UPDATE inventory_items
         SET physical_qty = physical_qty - ?,
             reserved_qty = reserved_qty - ?
         WHERE id = ?`,
      );

      for (const res of reservations) {
        commitStmt.run(
          res.reserved_qty,
          res.reserved_qty,
          res.inventory_item_id,
        );
      }

      tx.prepare(`DELETE FROM order_reservations WHERE order_id = ?`).run(id);
    } else if (
      orderRow.status === "pending" &&
      input.nextStatus === "cancelled"
    ) {
      const reservations = tx
        .prepare(
          `SELECT inventory_item_id, reserved_qty
           FROM order_reservations
           WHERE order_id = ?`,
        )
        .all(id) as ReservationRow[];

      const releaseStmt = tx.prepare(
        `UPDATE inventory_items
         SET reserved_qty = reserved_qty - ?
         WHERE id = ?`,
      );

      for (const res of reservations) {
        releaseStmt.run(res.reserved_qty, res.inventory_item_id);
      }

      tx.prepare(`DELETE FROM order_reservations WHERE order_id = ?`).run(id);
    }

    tx.prepare(`UPDATE orders SET status = ? WHERE id = ?`).run(
      input.nextStatus,
      id,
    );

    const lines = (
      tx
        .prepare(
          `SELECT menu_item_id, name_snapshot, qty, unit_price_cents
           FROM order_lines
           WHERE order_id = ?
           ORDER BY id ASC`,
        )
        .all(id) as OrderLineRow[]
    ).map(mapOrderLineRowToLine);

    const consumedRequirements: RecipeLineItem[] = (
      tx
        .prepare(
          `SELECT inventory_item_id, qty
           FROM order_consumed_requirements
           WHERE order_id = ?
           ORDER BY id ASC`,
        )
        .all(id) as RecipeLineRow[]
    ).map(mapRecipeLineRowToItem);

    onCommit(notify);

    return mapOrderRowToOrder(
      orderRow,
      lines,
      consumedRequirements,
      input.nextStatus,
    );
  });
};
