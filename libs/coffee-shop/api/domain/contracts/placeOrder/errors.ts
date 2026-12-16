import { z } from "zod";
import { InventoryUnitSchema } from "../../inventoryItem";
import {
  createErrorResponseSchema,
  RequestFailedErrorResponseSchema,
  ValidationErrorResponseSchema,
} from "../http";

export const InsufficientStockDetailsSchema = z.object({
  inventoryItemId: z.string(),
  ingredientName: z.string(),
  unit: InventoryUnitSchema,
  needed: z.number(),
  available: z.number(),
});
export type InsufficientStockDetails = z.infer<
  typeof InsufficientStockDetailsSchema
>;

export const InsufficientStockErrorResponseSchema = createErrorResponseSchema(
  "INSUFFICIENT_STOCK",
  InsufficientStockDetailsSchema,
);
export type InsufficientStockErrorResponse = z.infer<
  typeof InsufficientStockErrorResponseSchema
>;

export const PlaceOrderErrorResponseSchema = z.discriminatedUnion("code", [
  InsufficientStockErrorResponseSchema,
  ValidationErrorResponseSchema,
  RequestFailedErrorResponseSchema,
]);
export type PlaceOrderErrorResponse = z.infer<
  typeof PlaceOrderErrorResponseSchema
>;
