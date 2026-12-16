import { z } from "zod";
import {
  createErrorResponseSchema,
  EntityNotFoundErrorResponseSchema,
  RequestFailedErrorResponseSchema,
  ValidationErrorResponseSchema,
} from "../http";

export const InvalidOrderTransitionErrorResponseSchema =
  createErrorResponseSchema("INVALID_ORDER_TRANSITION");
export type InvalidOrderTransitionErrorResponse = z.infer<
  typeof InvalidOrderTransitionErrorResponseSchema
>;

export const TransitionOrderErrorResponseSchema = z.discriminatedUnion("code", [
  InvalidOrderTransitionErrorResponseSchema,
  EntityNotFoundErrorResponseSchema,
  ValidationErrorResponseSchema,
  RequestFailedErrorResponseSchema,
]);
export type TransitionOrderErrorResponse = z.infer<
  typeof TransitionOrderErrorResponseSchema
>;
