import { z } from "zod";

export const RecipeLineItemSchema = z.object({
  inventoryItemId: z.string().min(1),
  qty: z.number().positive(),
});

export type RecipeLineItem = z.infer<typeof RecipeLineItemSchema>;
