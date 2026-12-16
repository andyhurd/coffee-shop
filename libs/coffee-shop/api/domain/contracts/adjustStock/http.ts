import type {
  EntityNotFoundErrorHttpResponse,
  HttpEndpointSpec,
  HttpResponseSpec,
  RequestFailedErrorHttpResponse,
  ValidationErrorHttpResponse,
} from "../http";
import type { InvalidStockAdjustmentErrorResponse } from "./errors";
import type { AdjustStockResponse } from "./response";

export type InvalidStockAdjustmentErrorHttpResponse = HttpResponseSpec<
  409,
  InvalidStockAdjustmentErrorResponse
>;

export type AdjustStockSuccessHttpResponse = HttpResponseSpec<
  200,
  AdjustStockResponse
>;

export type AdjustStockErrorHttpResponse =
  | ValidationErrorHttpResponse
  | EntityNotFoundErrorHttpResponse
  | InvalidStockAdjustmentErrorHttpResponse
  | RequestFailedErrorHttpResponse;

export type AdjustStockHttpResponse = HttpEndpointSpec<
  AdjustStockSuccessHttpResponse,
  AdjustStockErrorHttpResponse
>;
