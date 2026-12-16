import { expect } from "@playwright/test";
import {
  AdjustStockErrorResponseSchema,
  AdjustStockResponseSchema,
  PlaceOrderErrorResponseSchema,
  PlaceOrderResponseSchema,
  ResetShopResponseSchema,
  TransitionOrderErrorResponseSchema,
  TransitionOrderResponseSchema,
} from "@coffee-shop/api/domain";
import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";

test.describe("API response & error contracts", () => {
  test.beforeEach(async ({ api }) => {
    await api.reset();
  });

  test.describe("POST /api/orders", () => {
    test("returns 201 PlaceOrderResponse for a valid order", async ({
      api,
    }) => {
      const res = await api.placeOrder([
        { menuItemId: MENU_ITEMS.espresso.id, qty: 1 },
      ]);
      expect(res.status()).toBe(201);
      const body = PlaceOrderResponseSchema.parse(await res.json());
      expect(body.order.status).toBe("pending");
    });

    test("returns 400 VALIDATION_ERROR for an invalid payload", async ({
      request,
    }) => {
      const res = await request.post("/api/orders", {
        data: { customerName: "", lines: [] },
      });
      expect(res.status()).toBe(400);
      const err = PlaceOrderErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("VALIDATION_ERROR");
      expect(err.details).toBeDefined();
    });

    test("returns 409 INSUFFICIENT_STOCK with ingredient details", async ({
      api,
    }) => {
      const res = await api.placeOrder([
        { menuItemId: MENU_ITEMS.espresso.id, qty: 9999 },
      ]);
      expect(res.status()).toBe(409);
      const err = PlaceOrderErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("INSUFFICIENT_STOCK");
      if (err.code === "INSUFFICIENT_STOCK") {
        expect(err.details.inventoryItemId).toBe(
          INVENTORY_ITEMS.espressoBeans.id,
        );
      }
    });
  });

  test.describe("PATCH /api/orders/[id]", () => {
    test("returns 200 TransitionOrderResponse for a valid transition", async ({
      api,
    }) => {
      const orderRes = await api.placeOrder([
        { menuItemId: MENU_ITEMS.espresso.id, qty: 1 },
      ]);
      const { order } = PlaceOrderResponseSchema.parse(await orderRes.json());

      const res = await api.transitionOrder(order.id, "preparing");
      expect(res.status()).toBe(200);
      const body = TransitionOrderResponseSchema.parse(await res.json());
      expect(body.order.status).toBe("preparing");
    });

    test("returns 400 VALIDATION_ERROR for an invalid nextStatus", async ({
      api,
      request,
    }) => {
      const orderRes = await api.placeOrder([
        { menuItemId: MENU_ITEMS.espresso.id, qty: 1 },
      ]);
      const { order } = PlaceOrderResponseSchema.parse(await orderRes.json());

      const res = await request.patch(`/api/orders/${order.id}`, {
        data: { nextStatus: "invalid_status" },
      });
      expect(res.status()).toBe(400);
      const err = TransitionOrderErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("VALIDATION_ERROR");
    });

    test("returns 404 ENTITY_NOT_FOUND for an unknown order", async ({
      api,
    }) => {
      const res = await api.transitionOrder("999999", "cancelled");
      expect(res.status()).toBe(404);
      const err = TransitionOrderErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("ENTITY_NOT_FOUND");
    });

    test("returns 409 INVALID_ORDER_TRANSITION from completed state", async ({
      api,
    }) => {
      const orderRes = await api.placeOrder([
        { menuItemId: MENU_ITEMS.espresso.id, qty: 1 },
      ]);
      const { order } = PlaceOrderResponseSchema.parse(await orderRes.json());

      await api.transitionOrder(order.id, "preparing");
      await api.transitionOrder(order.id, "completed");

      const res = await api.transitionOrder(order.id, "preparing");
      expect(res.status()).toBe(409);
      const err = TransitionOrderErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("INVALID_ORDER_TRANSITION");
    });
  });

  test.describe("POST /api/inventory/[id]/adjust", () => {
    test("returns 200 AdjustStockResponse for a valid restock", async ({
      api,
    }) => {
      const res = await api.adjustStock(INVENTORY_ITEMS.espressoBeans.id, 50);
      expect(res.status()).toBe(200);
      const body = AdjustStockResponseSchema.parse(await res.json());
      expect(body.item.physicalQty).toBe(
        INVENTORY_ITEMS.espressoBeans.physicalQty + 50,
      );
    });

    test("returns 400 VALIDATION_ERROR for a non-positive qty", async ({
      request,
    }) => {
      const res = await request.post(
        `/api/inventory/${INVENTORY_ITEMS.espressoBeans.id}/adjust`,
        {
          data: { event: "restock", qty: -5 },
        },
      );
      expect(res.status()).toBe(400);
      const err = AdjustStockErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("VALIDATION_ERROR");
    });

    test("returns 404 ENTITY_NOT_FOUND for an unknown inventory item", async ({
      api,
    }) => {
      const res = await api.adjustStock("nonexistent_item", 10);
      expect(res.status()).toBe(404);
      const err = AdjustStockErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("ENTITY_NOT_FOUND");
    });

    test("returns 409 INVALID_STOCK_ADJUSTMENT when wasting below zero", async ({
      api,
    }) => {
      const res = await api.adjustStock(
        INVENTORY_ITEMS.espressoBeans.id,
        -999999,
      );
      expect(res.status()).toBe(409);
      const err = AdjustStockErrorResponseSchema.parse(await res.json());
      expect(err.code).toBe("INVALID_STOCK_ADJUSTMENT");
    });
  });

  test.describe("POST /api/reset", () => {
    test("returns 200 ResetShopResponse", async ({ request }) => {
      const res = await request.post("/api/reset");
      expect(res.status()).toBe(200);
      const body = ResetShopResponseSchema.parse(await res.json());
      expect(body.success).toBe(true);
    });
  });
});
