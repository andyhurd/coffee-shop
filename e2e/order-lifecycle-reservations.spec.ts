import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";

test.describe("Order lifecycle reservations", () => {
  test("cancelling a pending order releases reserved stock for a new order", async ({
    shop,
  }) => {
    await shop.header.openKitchen();
    const { sellable: initialSellable } = await shop.inventory.snapshot(
      INVENTORY_ITEMS.croissant.name,
    );

    // Reserve all remaining sellable Butter Croissants first so sellable stock reaches 0
    await shop.header.openCashier();
    for (let i = 0; i < initialSellable.qty; i += 1) {
      await shop.customerForm.open();
      await shop.customerForm.fill({
        species: "human",
        currency: "USD",
        budget: 100,
      });
      await shop.customerForm.submit();
      await shop.menu.select({ [MENU_ITEMS.croissant.name]: 1 });
      await shop.menu.submit();
    }

    await shop.header.openKitchen();
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.croissant.name, {
      sellable: 0,
    });

    await shop.header.openCashier();
    const pendingCroissantOrder = shop.orders.byNumber(1);
    await shop.orders.expectStatus(pendingCroissantOrder, "pending");

    await shop.orders.cancel(pendingCroissantOrder);

    await shop.header.openKitchen();
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.croissant.name, {
      sellable: 1,
    });

    // Re-order the freed croissant and confirm sellable stock returns to 0
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      species: "human",
      currency: "USD",
      budget: 100,
    });
    await shop.customerForm.submit();
    await shop.menu.select({ [MENU_ITEMS.croissant.name]: 1 });
    await shop.menu.submit();

    await shop.header.openKitchen();
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.croissant.name, {
      sellable: 0,
    });
  });

  test("Prepare commits reserved stock and reduces physical and reserved counts", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      species: "human",
      currency: "USD",
      budget: 100,
    });
    await shop.customerForm.submit();
    await shop.menu.select({ [MENU_ITEMS.croissant.name]: 1 });
    await shop.menu.submit();

    const croissantOrder = shop.orders.byNumber(1);
    await shop.orders.expectStatus(croissantOrder, "pending");

    await shop.header.openKitchen();
    const before = await shop.inventory.snapshot(
      INVENTORY_ITEMS.croissant.name,
    );

    await shop.header.openCashier();
    await shop.orders.startPrep(croissantOrder);

    await shop.header.openKitchen();
    await shop.inventory.expectQuantities(INVENTORY_ITEMS.croissant.name, {
      physical: before.physical.qty - 1,
      reserved: before.reserved.qty - 1,
      sellable: before.sellable.qty,
    });
  });

  test("completes an order from Prepare to Complete and moves it to Completed tab", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      species: "human",
      currency: "USD",
      budget: 100,
    });
    await shop.customerForm.submit();
    await shop.menu.select({ [MENU_ITEMS.espresso.name]: 1 });
    await shop.menu.submit();

    const order = shop.orders.byNumber(1);
    await shop.orders.expectStatus(order, "pending");
    await shop.orders.startPrep(order);
    await shop.orders.expectStatus(order, "preparing");
    await shop.orders.complete(order);

    await shop.orders.filter("Completed");
    await shop.orders.expectStatus(order, "completed");
  });
});
