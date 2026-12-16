import {
  RequestFailedErrorResponseSchema,
  ResetShopResponseSchema,
} from "@coffee-shop/api/domain";
import type { ResetShopHttpResponse } from "@coffee-shop/api/domain";
import { request } from "./apiClient";

export const resetShop = () =>
  request<ResetShopHttpResponse>(
    "/api/reset",
    {
      method: "POST",
    },
    {
      schemas: {
        success: ResetShopResponseSchema,
        error: RequestFailedErrorResponseSchema,
      },
      operationName: "reset shop",
    },
  );
