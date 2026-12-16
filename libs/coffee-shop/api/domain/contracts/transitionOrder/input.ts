import { z } from "zod";
import { OrderStatusSchema } from "../../order";

export const TransitionOrderInputSchema = z.object({
  nextStatus: OrderStatusSchema,
});
export type TransitionOrderInput = z.infer<typeof TransitionOrderInputSchema>;
