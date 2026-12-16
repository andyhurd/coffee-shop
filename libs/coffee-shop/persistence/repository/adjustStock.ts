import type {
  InventoryItem,
  StockAdjustmentEvent,
} from "@coffee-shop/api/domain";

import { NotFoundError } from "./errors";
import { notify } from "./events";
import { type InventoryItemRow, mapInventoryRowToItem } from "./mappers";
import { getDb, runInTransaction } from "../db";

export const adjustStock = async (
  id: string,
  qty: number,
  event: StockAdjustmentEvent,
): Promise<InventoryItem> => {
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error(`Adjustment quantity must be greater than 0, got ${qty}`);
  }

  const db = getDb();

  return runInTransaction(db, (tx, onCommit) => {
    const row = tx
      .prepare(
        `SELECT id, name, unit, physical_qty, reserved_qty
         FROM inventory_items
         WHERE id = ?`,
      )
      .get(id) as InventoryItemRow | undefined;

    if (!row) {
      throw new NotFoundError(`Pantry item "${id}" not found`, id);
    }

    const delta = event === "restock" ? qty : -qty;
    const nextPhysicalQty = row.physical_qty + delta;

    if (nextPhysicalQty < 0) {
      throw new Error(
        `Cannot adjust "${row.name}" (${id}) by ${delta}: physical stock cannot be negative`,
      );
    }

    if (nextPhysicalQty < row.reserved_qty) {
      throw new Error(
        `Cannot adjust "${row.name}" (${id}) to ${nextPhysicalQty}: below reserved stock (${row.reserved_qty})`,
      );
    }

    tx.prepare(
      `UPDATE inventory_items
       SET physical_qty = ?
       WHERE id = ?`,
    ).run(nextPhysicalQty, id);

    onCommit(notify);

    return mapInventoryRowToItem({
      ...row,
      physical_qty: nextPhysicalQty,
    });
  });
};
