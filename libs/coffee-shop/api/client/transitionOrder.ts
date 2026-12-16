import {
  TransitionOrderErrorResponseSchema,
  TransitionOrderResponseSchema,
} from "@coffee-shop/api/domain";
import type {
  OrderStatus,
  TransitionOrderHttpResponse,
} from "@coffee-shop/api/domain";
import { request } from "./apiClient";

export const transitionOrder = (orderId: string, nextStatus: OrderStatus) =>
  request<TransitionOrderHttpResponse>(
    `/api/orders/${orderId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ nextStatus }),
    },
    {
      schemas: {
        success: TransitionOrderResponseSchema,
        error: TransitionOrderErrorResponseSchema,
      },
      operationName: "update order status",
    },
  );
