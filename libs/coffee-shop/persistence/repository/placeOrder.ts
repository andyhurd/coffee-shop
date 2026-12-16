import type {
  InventoryUnit,
  Order,
  PlaceOrderInput,
  RecipeLineItem,
} from "@coffee-shop/api/domain";

import { InsufficientStockError, NotFoundError } from "./errors";
import { getDb, runInTransaction } from "../db";
import { notify } from "./events";

interface MenuItemRow {
  id: string;
  name: string;
  price_cents: number;
}

interface RecipeRow {
  inventory_item_id: string;
  qty: number;
}

interface InventoryCheckRow {
  id: string;
  name: string;
  unit: InventoryUnit;
  physical_qty: number;
  reserved_qty: number;
}

export const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
  if (input.lines.length === 0) {
    throw new Error("Order must contain at least one item");
  }

  for (const line of input.lines) {
    if (!Number.isInteger(line.qty) || line.qty <= 0) {
      throw new Error(
        `Invalid quantity ${line.qty} for menu item "${line.menuItemId}"`,
      );
    }
  }

  const db = getDb();

  return runInTransaction(db, (tx, onCommit) => {
    const getMenuItem = tx.prepare(
      `SELECT id, name, price_cents FROM menu_items WHERE id = ?`,
    );
    const getRecipe = tx.prepare(
      `SELECT inventory_item_id, qty FROM menu_item_recipes WHERE menu_item_id = ?`,
    );
    const getInventoryItem = tx.prepare(
      `SELECT id, name, unit, physical_qty, reserved_qty FROM inventory_items WHERE id = ?`,
    );
    const reserveStock = tx.prepare(
      `UPDATE inventory_items
       SET reserved_qty = reserved_qty + ?
       WHERE id = ? AND (physical_qty - reserved_qty) >= ?`,
    );

    const orderLines: Order["lines"] = [];
    const consumedMap = new Map<string, number>();
    let totalCents = 0;

    // 1. Validate menu items, capture price/name snapshots, and aggregate ingredient needs
    for (const line of input.lines) {
      const menuRow = getMenuItem.get(line.menuItemId) as
        MenuItemRow | undefined;
      if (!menuRow) {
        throw new NotFoundError(
          `Menu item "${line.menuItemId}" not found`,
          line.menuItemId,
        );
      }

      const lineTotalCents = menuRow.price_cents * line.qty;
      totalCents += lineTotalCents;

      orderLines.push({
        menuItemId: menuRow.id,
        nameSnapshot: menuRow.name,
        qty: line.qty,
        unitPriceCents: menuRow.price_cents,
      });

      const recipeRows = getRecipe.all(menuRow.id) as RecipeRow[];
      for (const rec of recipeRows) {
        const needed = rec.qty * line.qty;
        consumedMap.set(
          rec.inventory_item_id,
          (consumedMap.get(rec.inventory_item_id) ?? 0) + needed,
        );
      }
    }

    const consumedRequirements: RecipeLineItem[] = Array.from(
      consumedMap.entries(),
    ).map(([inventoryItemId, qty]) => ({
      inventoryItemId,
      qty,
    }));

    // 2. Atomically check & reserve available stock (`physical_qty - reserved_qty`)
    for (const req of consumedRequirements) {
      const invRow = getInventoryItem.get(req.inventoryItemId) as
        InventoryCheckRow | undefined;
      if (!invRow) {
        throw new NotFoundError(
          `Inventory item "${req.inventoryItemId}" not found`,
          req.inventoryItemId,
        );
      }

      const updateResult = reserveStock.run(
        req.qty,
        req.inventoryItemId,
        req.qty,
      ) as {
        changes: number;
      };

      if (updateResult.changes === 0) {
        const available = invRow.physical_qty - invRow.reserved_qty;
        throw new InsufficientStockError({
          inventoryItemId: req.inventoryItemId,
          ingredientName: invRow.name,
          unit: invRow.unit,
          needed: req.qty,
          available,
        });
      }
    }

    // 3. Insert order, order_lines, order_consumed_requirements, and order_reservations
    const createdAt = new Date().toISOString();

    const orderInsertResult = tx
      .prepare(
        `INSERT INTO orders (customer_name, status, total_cents, created_at)
         VALUES (?, 'pending', ?, ?)`,
      )
      .run(input.customerName, totalCents, createdAt) as {
      lastInsertRowid: number | bigint;
    };
    const orderIdNum = Number(orderInsertResult.lastInsertRowid);
    const orderId = String(orderIdNum);

    const insertOrderLine = tx.prepare(
      `INSERT INTO order_lines (order_id, menu_item_id, name_snapshot, qty, unit_price_cents)
       VALUES (?, ?, ?, ?, ?)`,
    );
    for (const line of orderLines) {
      insertOrderLine.run(
        orderIdNum,
        line.menuItemId,
        line.nameSnapshot,
        line.qty,
        line.unitPriceCents,
      );
    }

    const insertConsumed = tx.prepare(
      `INSERT INTO order_consumed_requirements (order_id, inventory_item_id, qty)
       VALUES (?, ?, ?)`,
    );
    const insertReservation = tx.prepare(
      `INSERT INTO order_reservations (order_id, inventory_item_id, reserved_qty)
       VALUES (?, ?, ?)`,
    );

    for (const req of consumedRequirements) {
      insertConsumed.run(orderIdNum, req.inventoryItemId, req.qty);
      insertReservation.run(orderIdNum, req.inventoryItemId, req.qty);
    }

    onCommit(notify);

    return {
      id: orderId,
      customerName: input.customerName,
      status: "pending",
      lines: orderLines,
      consumedRequirements,
      totalCents,
      createdAt,
    };
  });
};
