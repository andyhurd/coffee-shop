import { z } from "zod";
import { InventoryItemSchema } from "../inventoryItem";
import { MenuItemSchema } from "../menuItem";
import { OrderSchema } from "../order";

export const ShopStateSchema = z.object({
  menu: z.array(MenuItemSchema),
  inventory: z.array(InventoryItemSchema),
  orders: z.array(OrderSchema),
});
export type ShopState = z.infer<typeof ShopStateSchema>;
