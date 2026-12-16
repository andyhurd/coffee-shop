import type {
  EntityNotFoundErrorHttpResponse,
  HttpEndpointSpec,
  HttpResponseSpec,
  RequestFailedErrorHttpResponse,
  ValidationErrorHttpResponse,
} from "../http";
import type { InvalidOrderTransitionErrorResponse } from "./errors";
import type { TransitionOrderResponse } from "./response";

export type InvalidOrderTransitionErrorHttpResponse = HttpResponseSpec<
  409,
  InvalidOrderTransitionErrorResponse
>;

export type TransitionOrderSuccessHttpResponse = HttpResponseSpec<
  200,
  TransitionOrderResponse
>;

export type TransitionOrderErrorHttpResponse =
  | ValidationErrorHttpResponse
  | EntityNotFoundErrorHttpResponse
  | InvalidOrderTransitionErrorHttpResponse
  | RequestFailedErrorHttpResponse;

export type TransitionOrderHttpResponse = HttpEndpointSpec<
  TransitionOrderSuccessHttpResponse,
  TransitionOrderErrorHttpResponse
>;
