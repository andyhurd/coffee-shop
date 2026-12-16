import { z } from "zod";

export const InventoryUnitSchema = z.enum(["g", "ml", "each"]);
export type InventoryUnit = z.infer<typeof InventoryUnitSchema>;

export const InventoryItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  unit: InventoryUnitSchema,
  physicalQty: z.number().nonnegative(),
  reservedQty: z.number().nonnegative().default(0),
});

export type InventoryItem = z.infer<typeof InventoryItemSchema>;
export type Inventory = InventoryItem[];
