import { expect } from "@playwright/test";
import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";

test.describe("Inventory management", () => {
  test("restocks physical and sellable inventory", async ({ shop }) => {
    await shop.header.openKitchen();
    const before = await shop.inventory.snapshot(
      INVENTORY_ITEMS.wholeMilk.name,
    );

    await shop.inventory.restock(INVENTORY_ITEMS.wholeMilk.name, 250);

    await expect(shop.notifications.status()).toContainText(/Restocked \+250/i);
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.wholeMilk.name, {
      physical: before.physical.qty + 250,
      sellable: before.sellable.qty + 250,
    });
  });

  test("wastes physical and sellable inventory", async ({ shop }) => {
    await shop.header.openKitchen();
    const before = await shop.inventory.snapshot(
      INVENTORY_ITEMS.espressoBeans.name,
    );

    await shop.inventory.waste(INVENTORY_ITEMS.espressoBeans.name, 100);

    await expect(shop.notifications.status()).toContainText(
      /Recorded -100.*waste/i,
    );
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.espressoBeans.name, {
      physical: before.physical.qty - 100,
      sellable: before.sellable.qty - 100,
    });
  });

  test("rejects wasting reserved stock and surfaces alert toast", async ({
    api,
    shop,
  }) => {
    await api.placeOrder([{ menuItemId: MENU_ITEMS.croissant.id, qty: 1 }]);

    await shop.header.openKitchen();
    const before = await shop.inventory.snapshot(
      INVENTORY_ITEMS.croissant.name,
    );

    await shop.inventory.waste(
      INVENTORY_ITEMS.croissant.name,
      before.physical.qty,
    );

    await expect(shop.notifications.alert()).toContainText(/reserved stock/i);
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.croissant.name, {
      physical: before.physical.qty,
      reserved: before.reserved.qty,
      sellable: before.sellable.qty,
    });
  });
});
