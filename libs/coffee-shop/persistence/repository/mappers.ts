import type {
  InventoryItem,
  InventoryUnit,
  MenuAudience,
  MenuItem,
  Order,
  OrderLine,
  OrderStatus,
  RecipeLineItem,
} from "@coffee-shop/api/domain";

export interface InventoryItemRow {
  id: string;
  name: string;
  unit: InventoryUnit;
  physical_qty: number;
  reserved_qty: number;
}

export interface MenuItemRow {
  id: string;
  name: string;
  price_cents: number;
  audience: MenuAudience;
}

export interface RecipeLineRow {
  menu_item_id?: string;
  order_id?: number;
  inventory_item_id: string;
  qty: number;
}

export interface OrderRow {
  id: number;
  customer_name: string;
  status: OrderStatus;
  total_cents: number;
  created_at: string;
}

export interface OrderLineRow {
  order_id?: number;
  menu_item_id: string;
  name_snapshot: string;
  qty: number;
  unit_price_cents: number;
}

export const mapInventoryRowToItem = (
  row: InventoryItemRow,
): InventoryItem => ({
  id: row.id,
  name: row.name,
  unit: row.unit,
  physicalQty: row.physical_qty,
  reservedQty: row.reserved_qty,
});

export const mapMenuItemRowToItem = (
  row: MenuItemRow,
  recipe: RecipeLineItem[],
): MenuItem => ({
  id: row.id,
  name: row.name,
  priceCents: row.price_cents,
  audience: row.audience,
  recipe,
});

export const mapRecipeLineRowToItem = (row: RecipeLineRow): RecipeLineItem => ({
  inventoryItemId: row.inventory_item_id,
  qty: row.qty,
});

export const mapOrderLineRowToLine = (row: OrderLineRow): OrderLine => ({
  menuItemId: row.menu_item_id,
  nameSnapshot: row.name_snapshot,
  qty: row.qty,
  unitPriceCents: row.unit_price_cents,
});

export const mapOrderRowToOrder = (
  row: OrderRow,
  lines: OrderLine[],
  consumedRequirements: RecipeLineItem[],
  statusOverride?: OrderStatus,
): Order => ({
  id: String(row.id),
  customerName: row.customer_name,
  status: statusOverride ?? row.status,
  lines,
  consumedRequirements,
  totalCents: row.total_cents,
  createdAt: row.created_at,
});
