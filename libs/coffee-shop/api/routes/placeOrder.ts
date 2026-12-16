import {
  InsufficientStockError,
  shopRepository,
} from "@coffee-shop/persistence";
import { PlaceOrderInputSchema } from "@coffee-shop/api/domain";
import type { PlaceOrderHttpResponse } from "@coffee-shop/api/domain";
import { getErrorMessage } from "@coffee-shop/utils";
import {
  insufficientStockResponse,
  requestFailedResponse,
} from "./errorResponses";
import { jsonResponse, parseValidatedBody } from "./routeHelpers";
import type { TypedResponse } from "./routeHelpers";

export const placeOrder = async (
  request: Request,
): Promise<TypedResponse<PlaceOrderHttpResponse>> => {
  const body = await parseValidatedBody(request, PlaceOrderInputSchema);
  if (!body.ok) {
    return jsonResponse(body.error);
  }

  try {
    const order = await shopRepository.placeOrder(body.data);
    return jsonResponse({ status: 201, body: { order } });
  } catch (err: unknown) {
    if (err instanceof InsufficientStockError) {
      return jsonResponse(insufficientStockResponse(err.message, err.details));
    }
    return jsonResponse(
      requestFailedResponse(getErrorMessage(err, "Unable to place order")),
    );
  }
};
