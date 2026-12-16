import { shopRepository } from "@coffee-shop/persistence";
import type { ResetShopHttpResponse } from "@coffee-shop/api/domain";
import { getErrorMessage } from "@coffee-shop/utils";
import { requestFailedResponse } from "./errorResponses";
import { jsonResponse } from "./routeHelpers";
import type { TypedResponse } from "./routeHelpers";

export const resetShop = async (): Promise<
  TypedResponse<ResetShopHttpResponse>
> => {
  try {
    await shopRepository.resetShop();
    return jsonResponse({ status: 200, body: { success: true } });
  } catch (err: unknown) {
    return jsonResponse(
      requestFailedResponse(getErrorMessage(err, "Unable to reset shop")),
    );
  }
};
