import { z } from "zod";

export const StockAdjustmentEventSchema = z.enum(["restock", "waste"]);
export type StockAdjustmentEvent = z.infer<typeof StockAdjustmentEventSchema>;

export const AdjustStockInputSchema = z.object({
  event: StockAdjustmentEventSchema,
  qty: z.number().positive(),
});
export type AdjustStockInput = z.infer<typeof AdjustStockInputSchema>;
