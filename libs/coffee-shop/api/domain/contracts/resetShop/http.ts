import type {
  HttpEndpointSpec,
  HttpResponseSpec,
  RequestFailedErrorHttpResponse,
} from "../http";
import type { ResetShopResponse } from "./response";

export type ResetShopSuccessHttpResponse = HttpResponseSpec<
  200,
  ResetShopResponse
>;

export type ResetShopErrorHttpResponse = RequestFailedErrorHttpResponse;

export type ResetShopHttpResponse = HttpEndpointSpec<
  ResetShopSuccessHttpResponse,
  ResetShopErrorHttpResponse
>;
