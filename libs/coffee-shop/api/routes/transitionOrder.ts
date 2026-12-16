import { NotFoundError, shopRepository } from "@coffee-shop/persistence";
import { TransitionOrderInputSchema } from "@coffee-shop/api/domain";
import type { TransitionOrderHttpResponse } from "@coffee-shop/api/domain";
import { getErrorMessage } from "@coffee-shop/utils";
import {
  entityNotFoundResponse,
  invalidOrderTransitionResponse,
} from "./errorResponses";
import { jsonResponse, parseValidatedBody } from "./routeHelpers";
import type { TypedResponse } from "./routeHelpers";

export const transitionOrder = async (
  request: Request,
  id: string,
): Promise<TypedResponse<TransitionOrderHttpResponse>> => {
  const body = await parseValidatedBody(request, TransitionOrderInputSchema);
  if (!body.ok) {
    return jsonResponse(body.error);
  }

  try {
    const order = await shopRepository.transitionOrder(id, body.data);
    return jsonResponse({ status: 200, body: { order } });
  } catch (err: unknown) {
    if (err instanceof NotFoundError) {
      return jsonResponse(entityNotFoundResponse(err.message));
    }

    return jsonResponse(
      invalidOrderTransitionResponse(
        getErrorMessage(err, "Invalid order transition"),
      ),
    );
  }
};
