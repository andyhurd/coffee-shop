import { NotFoundError, shopRepository } from "@coffee-shop/persistence";
import { AdjustStockInputSchema } from "@coffee-shop/api/domain";
import type { AdjustStockHttpResponse } from "@coffee-shop/api/domain";
import { getErrorMessage } from "@coffee-shop/utils";
import {
  entityNotFoundResponse,
  invalidStockAdjustmentResponse,
} from "./errorResponses";
import { jsonResponse, parseValidatedBody } from "./routeHelpers";
import type { TypedResponse } from "./routeHelpers";

export const adjustStock = async (
  request: Request,
  id: string,
): Promise<TypedResponse<AdjustStockHttpResponse>> => {
  const body = await parseValidatedBody(request, AdjustStockInputSchema);
  if (!body.ok) {
    return jsonResponse(body.error);
  }

  try {
    const item = await shopRepository.adjustStock(
      id,
      body.data.qty,
      body.data.event,
    );
    return jsonResponse({ status: 200, body: { item } });
  } catch (err: unknown) {
    if (err instanceof NotFoundError) {
      return jsonResponse(entityNotFoundResponse(err.message));
    }

    return jsonResponse(
      invalidStockAdjustmentResponse(
        getErrorMessage(err, "Could not adjust stock"),
      ),
    );
  }
};
