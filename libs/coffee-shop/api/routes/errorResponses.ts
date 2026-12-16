import { createRequestFailedError } from "@coffee-shop/api/domain";
import type {
  EntityNotFoundErrorHttpResponse,
  InsufficientStockDetails,
  InsufficientStockErrorHttpResponse,
  InvalidOrderTransitionErrorHttpResponse,
  InvalidStockAdjustmentErrorHttpResponse,
  RequestFailedErrorHttpResponse,
  ValidationErrorHttpResponse,
} from "@coffee-shop/api/domain";

export const validationErrorResponse = (
  error: string,
  details?: unknown,
): ValidationErrorHttpResponse => ({
  status: 400,
  body: {
    error,
    code: "VALIDATION_ERROR",
    ...(details !== undefined ? { details } : {}),
  },
});

export const entityNotFoundResponse = (
  error: string,
): EntityNotFoundErrorHttpResponse => ({
  status: 404,
  body: {
    error,
    code: "ENTITY_NOT_FOUND",
  },
});

export const requestFailedResponse = (
  error: string,
): RequestFailedErrorHttpResponse => ({
  status: 500,
  body: createRequestFailedError(error),
});

export const insufficientStockResponse = (
  error: string,
  details: InsufficientStockDetails,
): InsufficientStockErrorHttpResponse => ({
  status: 409,
  body: {
    error,
    code: "INSUFFICIENT_STOCK",
    details,
  },
});

export const invalidOrderTransitionResponse = (
  error: string,
): InvalidOrderTransitionErrorHttpResponse => ({
  status: 409,
  body: {
    error,
    code: "INVALID_ORDER_TRANSITION",
  },
});

export const invalidStockAdjustmentResponse = (
  error: string,
): InvalidStockAdjustmentErrorHttpResponse => ({
  status: 409,
  body: {
    error,
    code: "INVALID_STOCK_ADJUSTMENT",
  },
});
