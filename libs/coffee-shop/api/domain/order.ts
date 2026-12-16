import { z } from "zod";
import { RecipeLineItemSchema } from "./recipeLineItem";

export const OrderStatusSchema = z.enum([
  "pending",
  "preparing",
  "completed",
  "cancelled",
]);

export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const OrderLineSchema = z.object({
  menuItemId: z.string().min(1),
  nameSnapshot: z.string().min(1),
  qty: z.number().int().positive(),
  unitPriceCents: z.number().int().nonnegative(),
});

export type OrderLine = z.infer<typeof OrderLineSchema>;

export const OrderSchema = z.object({
  id: z.string().min(1),
  customerName: z.string().min(1),
  status: OrderStatusSchema,
  lines: z.array(OrderLineSchema),
  consumedRequirements: z.array(RecipeLineItemSchema),
  totalCents: z.number().int().nonnegative(),
  createdAt: z.string().min(1),
});

export type Order = z.infer<typeof OrderSchema>;
export type Orders = Order[];
