import {
  PlaceOrderErrorResponseSchema,
  PlaceOrderResponseSchema,
} from "@coffee-shop/api/domain";
import type {
  PlaceOrderHttpResponse,
  PlaceOrderInput,
} from "@coffee-shop/api/domain";
import { request } from "./apiClient";

export const placeOrder = (input: PlaceOrderInput) =>
  request<PlaceOrderHttpResponse>(
    "/api/orders",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    {
      schemas: {
        success: PlaceOrderResponseSchema,
        error: PlaceOrderErrorResponseSchema,
      },
      operationName: "place order",
    },
  );
