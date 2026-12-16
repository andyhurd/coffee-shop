import { z } from "zod";

export const ResetShopResponseSchema = z.object({
  success: z.literal(true),
});
export type ResetShopResponse = z.infer<typeof ResetShopResponseSchema>;
