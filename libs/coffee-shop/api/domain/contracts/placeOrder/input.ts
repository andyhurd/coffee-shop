import { z } from "zod";

export const PlaceOrderInputSchema = z.object({
  customerName: z.string().trim().min(1),
  lines: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        qty: z.number().int().positive(),
      }),
    )
    .min(1),
});
export type PlaceOrderInput = z.infer<typeof PlaceOrderInputSchema>;
