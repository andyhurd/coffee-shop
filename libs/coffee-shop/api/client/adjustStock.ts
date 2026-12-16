import {
  AdjustStockErrorResponseSchema,
  AdjustStockResponseSchema,
} from "@coffee-shop/api/domain";
import type {
  AdjustStockHttpResponse,
  AdjustStockInput,
} from "@coffee-shop/api/domain";
import { request } from "./apiClient";

export const adjustStock = (id: string, input: AdjustStockInput) =>
  request<AdjustStockHttpResponse>(
    `/api/inventory/${id}/adjust`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    {
      schemas: {
        success: AdjustStockResponseSchema,
        error: AdjustStockErrorResponseSchema,
      },
      operationName: "adjust stock",
    },
  );
