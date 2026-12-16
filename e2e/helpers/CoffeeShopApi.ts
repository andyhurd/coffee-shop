import { expect, type APIRequestContext } from "@playwright/test";

export interface OrderLinePayload {
  menuItemId: string;
  qty: number;
}

export class CoffeeShopApi {
  constructor(private readonly request: APIRequestContext) {}

  async reset(): Promise<void> {
    const res = await this.request.post("/api/reset");
    expect(res.ok()).toBeTruthy();
  }

  placeOrder(lines: OrderLinePayload[], customerName = "Test Guest") {
    return this.request.post("/api/orders", {
      data: { customerName, lines },
    });
  }

  transitionOrder(
    orderId: string,
    nextStatus: "preparing" | "cancelled" | "completed",
  ) {
    return this.request.patch(`/api/orders/${orderId}`, {
      data: { nextStatus },
    });
  }

  adjustStock(inventoryItemId: string, delta: number) {
    const payload = {
      qty: Math.abs(delta),
      event: delta > 0 ? "restock" : "waste",
    };
    return this.request.post(`/api/inventory/${inventoryItemId}/adjust`, {
      data: payload,
    });
  }
}
