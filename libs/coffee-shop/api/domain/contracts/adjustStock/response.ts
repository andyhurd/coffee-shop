import { z } from "zod";
import { InventoryItemSchema } from "../../inventoryItem";

export const AdjustStockResponseSchema = z.object({
  item: InventoryItemSchema,
});
export type AdjustStockResponse = z.infer<typeof AdjustStockResponseSchema>;
