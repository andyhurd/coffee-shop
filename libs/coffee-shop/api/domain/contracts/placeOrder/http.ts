import type {
  HttpEndpointSpec,
  HttpResponseSpec,
  RequestFailedErrorHttpResponse,
  ValidationErrorHttpResponse,
} from "../http";
import type { InsufficientStockErrorResponse } from "./errors";
import type { PlaceOrderResponse } from "./response";

export type InsufficientStockErrorHttpResponse = HttpResponseSpec<
  409,
  InsufficientStockErrorResponse
>;

export type PlaceOrderSuccessHttpResponse = HttpResponseSpec<
  201,
  PlaceOrderResponse
>;

export type PlaceOrderErrorHttpResponse =
  | ValidationErrorHttpResponse
  | InsufficientStockErrorHttpResponse
  | RequestFailedErrorHttpResponse;

export type PlaceOrderHttpResponse = HttpEndpointSpec<
  PlaceOrderSuccessHttpResponse,
  PlaceOrderErrorHttpResponse
>;
