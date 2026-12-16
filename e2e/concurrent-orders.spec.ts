import { expect } from "@playwright/test";
import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";

test.describe("Concurrent placeOrder under tight stock", () => {
  test("allows only one order when two competing orders race for the last available stock", async ({
    api,
    shop,
  }) => {
    await shop.header.openKitchen();

    const { physical } = await shop.inventory.snapshot(
      INVENTORY_ITEMS.wholeMilk.name,
    );

    // Leave exactly 240 ml available (1 Caffè Latte)
    const wasteToLeaveOne = physical.qty - 240;
    if (wasteToLeaveOne > 0) {
      const wasteRes = await api.adjustStock(
        INVENTORY_ITEMS.wholeMilk.id,
        -wasteToLeaveOne,
      );
      expect(wasteRes.ok()).toBeTruthy();

      await shop.inventory.expectQuantities(INVENTORY_ITEMS.wholeMilk.name, {
        physical: 240,
      });
    }

    // Race two concurrent placeOrder requests for 1 Caffè Latte each
    const [resA, resB] = await Promise.all([
      api.placeOrder([{ menuItemId: MENU_ITEMS.latte.id, qty: 1 }]),
      api.placeOrder([{ menuItemId: MENU_ITEMS.latte.id, qty: 1 }]),
    ]);

    const statuses = [resA.status(), resB.status()].sort();
    expect(statuses).toEqual([201, 409]);

    // Switch back to Orders and verify the single committed order arrives over SSE
    await shop.header.openCashier();
    await shop.orders.expectCount(1);
    await shop.orders.expectStatus(shop.orders.byNumber(1), "pending");

    // Verify Whole Milk sellable stock settles at 0 ml without over-reserving
    await shop.header.openKitchen();
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.wholeMilk.name, {
      sellable: 0,
    });
  });
});
