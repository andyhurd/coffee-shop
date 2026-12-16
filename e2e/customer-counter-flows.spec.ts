import { expect } from "@playwright/test";
import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";

test.describe("Customer counter flows", () => {
  test("displays Quadruped Menu and STK currency for dog customers", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({ species: "dog" });
    await shop.customerForm.expectValues({ currency: "STK" });
    await shop.customerForm.submit();

    await expect(shop.menu.heading("Quadruped Menu")).toBeVisible();
    await expect(shop.menu.row(MENU_ITEMS.puppuccino.name)).toBeVisible();
    await expect(shop.menu.row(MENU_ITEMS.dogBiscuit.name)).toBeVisible();
    await expect(shop.menu.row(MENU_ITEMS.espresso.name)).toHaveCount(0);
  });

  test("displays Bipedal Menu and USD currency for human customers", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({ species: "dog" });
    await shop.customerForm.fill({ species: "human" });
    await shop.customerForm.expectValues({ currency: "USD" });
    await shop.customerForm.submit();

    await expect(shop.menu.heading("Bipedal Menu")).toBeVisible();
    await expect(shop.menu.row(MENU_ITEMS.espresso.name)).toBeVisible();
    await expect(shop.menu.row(MENU_ITEMS.dogBiscuit.name)).toHaveCount(0);
  });

  test("rejects over-budget submission and supports walking away", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      name: "Broke Bob",
      species: "human",
      currency: "USD",
      budget: 1,
    });
    await shop.customerForm.submit();

    await shop.menu.select({ [MENU_ITEMS.latte.name]: 1 });
    await shop.menu.submit();

    await expect(shop.notifications.alert()).toContainText(
      "Insufficient funds",
    );

    await shop.customerForm.walkAway();
    await shop.customerForm.expectEmpty();
    await expect(shop.notifications.status()).toContainText(
      "Broke Bob walked away without buying.",
    );
  });

  test("carries custom customer name into Kitchen OrderQueue over SSE", async ({
    shop,
    openShopClient,
  }) => {
    const kitchen = await openShopClient();
    await kitchen.header.openKitchen();

    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      name: "Sarah",
      species: "human",
      currency: "USD",
      budget: 20,
    });
    await shop.customerForm.submit();

    await shop.menu.select({ [MENU_ITEMS.espresso.name]: 1 });
    await shop.menu.submit();

    await kitchen.orders.expectStatus(kitchen.orders.row("Sarah"), "pending");
  });

  test("formats and enforces non-USD fiat currencies (JPY)", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      name: "Kenji",
      species: "human",
      currency: "JPY",
      budget: 5000,
    });
    await shop.customerForm.submit();

    await expect(shop.menu.row(MENU_ITEMS.latte.name)).toContainText("¥750");
    await shop.menu.select({ [MENU_ITEMS.latte.name]: 1 });
    await expect(shop.menu.cartTotal()).toContainText("¥");
    await shop.menu.submit();

    await expect(shop.notifications.status()).toContainText("Kenji");
  });

  test("shows Out of stock badge and surfaces InsufficientStockError without internal IDs", async ({
    api,
    shop,
  }) => {
    const wasteRes = await api.adjustStock(
      INVENTORY_ITEMS.croissant.id,
      -INVENTORY_ITEMS.croissant.physicalQty,
    );
    expect(wasteRes.ok()).toBeTruthy();

    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      name: "Hungry Guest",
      species: "human",
      currency: "USD",
      budget: 100,
    });
    await shop.customerForm.submit();

    await expect(shop.menu.row(MENU_ITEMS.croissant.name)).toContainText(
      "Out of stock",
    );
    await shop.menu.select({ [MENU_ITEMS.croissant.name]: 1 });
    await shop.menu.submit();

    const alert = shop.notifications.alert();
    await expect(alert).toContainText(
      `Not enough ${INVENTORY_ITEMS.croissant.name}`,
    );
    await expect(alert).not.toContainText(INVENTORY_ITEMS.croissant.id);
  });

  test("requires a non-empty customer name before starting an order", async ({
    shop,
  }) => {
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({ name: "   " });
    await expect(shop.customerForm.submitButton()).toBeDisabled();

    await shop.customerForm.fill({ name: "Alex" });
    await expect(shop.customerForm.submitButton()).toBeEnabled();
  });
});
