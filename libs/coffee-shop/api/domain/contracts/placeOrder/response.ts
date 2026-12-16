import { z } from "zod";
import { OrderSchema } from "../../order";

export const PlaceOrderResponseSchema = z.object({
  order: OrderSchema,
});
export type PlaceOrderResponse = z.infer<typeof PlaceOrderResponseSchema>;
