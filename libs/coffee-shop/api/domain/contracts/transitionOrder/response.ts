import { z } from "zod";
import { OrderSchema } from "../../order";

export const TransitionOrderResponseSchema = z.object({
  order: OrderSchema,
});
export type TransitionOrderResponse = z.infer<
  typeof TransitionOrderResponseSchema
>;
