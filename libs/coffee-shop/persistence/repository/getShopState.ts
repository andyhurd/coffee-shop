import type {
  Inventory,
  Menu,
  Order,
  Orders,
  RecipeLineItem,
} from "@coffee-shop/api/domain";
import type { ShopState } from "./ShopRepository";
import {
  type InventoryItemRow,
  type MenuItemRow,
  type OrderLineRow,
  type OrderRow,
  type RecipeLineRow,
  mapInventoryRowToItem,
  mapMenuItemRowToItem,
  mapOrderLineRowToLine,
  mapOrderRowToOrder,
  mapRecipeLineRowToItem,
} from "./mappers";
import { getDb } from "../db";

const pushToMapList = <K, V>(map: Map<K, V[]>, key: K, value: V): void => {
  const existing = map.get(key);
  if (existing) {
    existing.push(value);
  } else {
    map.set(key, [value]);
  }
};

export const getShopState = async (): Promise<ShopState> => {
  const db = getDb();

  const inventoryRows = db
    .prepare(
      `SELECT id, name, unit, physical_qty, reserved_qty
       FROM inventory_items
       ORDER BY id ASC`,
    )
    .all() as InventoryItemRow[];

  const inventory: Inventory = inventoryRows.map(mapInventoryRowToItem);

  const menuItemRows = db
    .prepare(
      `SELECT id, name, price_cents, audience
       FROM menu_items
       ORDER BY id ASC`,
    )
    .all() as MenuItemRow[];

  const recipeRows = db
    .prepare(
      `SELECT menu_item_id, inventory_item_id, qty
       FROM menu_item_recipes
       ORDER BY menu_item_id ASC, inventory_item_id ASC`,
    )
    .all() as RecipeLineRow[];

  const recipesByMenuItemId = new Map<string, RecipeLineItem[]>();
  for (const row of recipeRows) {
    if (row.menu_item_id) {
      pushToMapList(
        recipesByMenuItemId,
        row.menu_item_id,
        mapRecipeLineRowToItem(row),
      );
    }
  }

  const menu: Menu = menuItemRows.map((row) =>
    mapMenuItemRowToItem(row, recipesByMenuItemId.get(row.id) ?? []),
  );

  const orderRows = db
    .prepare(
      `SELECT id, customer_name, status, total_cents, created_at
       FROM orders
       ORDER BY created_at DESC, id DESC`,
    )
    .all() as OrderRow[];

  const orderLineRows = db
    .prepare(
      `SELECT order_id, menu_item_id, name_snapshot, qty, unit_price_cents
       FROM order_lines
       ORDER BY id ASC`,
    )
    .all() as OrderLineRow[];

  const consumedRows = db
    .prepare(
      `SELECT order_id, inventory_item_id, qty
       FROM order_consumed_requirements
       ORDER BY id ASC`,
    )
    .all() as RecipeLineRow[];

  const linesByOrderId = new Map<string, Order["lines"]>();
  for (const row of orderLineRows) {
    if (row.order_id !== undefined) {
      pushToMapList(
        linesByOrderId,
        String(row.order_id),
        mapOrderLineRowToLine(row),
      );
    }
  }

  const consumedByOrderId = new Map<string, RecipeLineItem[]>();
  for (const row of consumedRows) {
    if (row.order_id !== undefined) {
      pushToMapList(
        consumedByOrderId,
        String(row.order_id),
        mapRecipeLineRowToItem(row),
      );
    }
  }

  const orders: Orders = orderRows.map((row) => {
    const orderId = String(row.id);
    return mapOrderRowToOrder(
      row,
      linesByOrderId.get(orderId) ?? [],
      consumedByOrderId.get(orderId) ?? [],
    );
  });

  return {
    menu,
    inventory,
    orders,
  };
};
