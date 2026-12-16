import { z } from "zod";
import {
  createErrorResponseSchema,
  EntityNotFoundErrorResponseSchema,
  RequestFailedErrorResponseSchema,
  ValidationErrorResponseSchema,
} from "../http";

export const InvalidStockAdjustmentErrorResponseSchema =
  createErrorResponseSchema("INVALID_STOCK_ADJUSTMENT");
export type InvalidStockAdjustmentErrorResponse = z.infer<
  typeof InvalidStockAdjustmentErrorResponseSchema
>;

export const AdjustStockErrorResponseSchema = z.discriminatedUnion("code", [
  InvalidStockAdjustmentErrorResponseSchema,
  EntityNotFoundErrorResponseSchema,
  ValidationErrorResponseSchema,
  RequestFailedErrorResponseSchema,
]);
export type AdjustStockErrorResponse = z.infer<
  typeof AdjustStockErrorResponseSchema
>;
