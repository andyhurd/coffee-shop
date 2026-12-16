import { expect } from "@playwright/test";
import { INVENTORY_ITEMS, MENU_ITEMS } from "@coffee-shop/mocks";

import { test } from "./fixtures/shopFixture";
import type { CoffeeShopPage, InventorySnapshot } from "./pages/CoffeeShopPage";

const waitForInventory = async (
  client: CoffeeShopPage,
  ingredient: string,
  predicate: (snap: InventorySnapshot) => boolean,
): Promise<InventorySnapshot> => {
  let latest = await client.inventory.snapshot(ingredient);
  await expect
    .poll(async () => {
      latest = await client.inventory.snapshot(ingredient);
      return predicate(latest);
    })
    .toBe(true);
  return latest;
};

test.describe("Multi-client SSE synchronization", () => {
  test("broadcasts order placement, Start Prep, Cancel, and Reset Shop Store over SSE", async ({
    shop,
    openShopClient,
  }) => {
    const peerClient = await openShopClient();

    await peerClient.header.openKitchen();

    const baselineMilk = await peerClient.inventory.snapshot(
      INVENTORY_ITEMS.wholeMilk.name,
    );

    // 1. Order placement broadcasts reservation updates to peer client
    await shop.header.openCashier();
    await shop.customerForm.open();
    await shop.customerForm.fill({
      species: "human",
      currency: "USD",
      budget: 100,
    });
    await shop.customerForm.submit();
    await shop.menu.select({ [MENU_ITEMS.latte.name]: 1 });
    await shop.menu.submit();

    await peerClient.header.openKitchen();
    await waitForInventory(
      peerClient,
      INVENTORY_ITEMS.wholeMilk.name,
      (snap) => snap.reserved.qty !== baselineMilk.reserved.qty,
    );

    // 2. Start Prep broadcasts physical stock commit to peer client
    const latteOrder = shop.orders.byNumber(1);
    await shop.orders.expectStatus(latteOrder, "pending");
    await shop.orders.startPrep(latteOrder);

    await waitForInventory(
      peerClient,
      INVENTORY_ITEMS.wholeMilk.name,
      (snap) => snap.physical.qty < baselineMilk.physical.qty,
    );

    // 3. Cancel broadcasts reservation release to peer client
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
    const afterCroissantOrder = await waitForInventory(
      peerClient,
      INVENTORY_ITEMS.croissant.name,
      (snap) => snap.reserved.qty !== 0,
    );

    await shop.header.openCashier();
    const croissantOrder = shop.orders.byNumber(2);
    await shop.orders.expectStatus(croissantOrder, "pending");
    await shop.orders.cancel(croissantOrder);

    await peerClient.header.openKitchen();
    await waitForInventory(
      peerClient,
      INVENTORY_ITEMS.croissant.name,
      (snap) => snap.sellable.qty !== afterCroissantOrder.sellable.qty,
    );

    // 4. Reset Shop Store broadcasts full baseline restore over SSE
    await shop.header.reset();
    await peerClient.header.openKitchen();
    await waitForInventory(
      peerClient,
      INVENTORY_ITEMS.wholeMilk.name,
      (snap) => snap.physical.qty === baselineMilk.physical.qty,
    );
  });

  test("syncs updates across an isolated browser context over SSE", async ({
    shop,
    openShopClient,
  }) => {
    const isolatedClient = await openShopClient({ isolatedContext: true });

    await isolatedClient.header.openKitchen();

    const beforeCroissant = await isolatedClient.inventory.snapshot(
      INVENTORY_ITEMS.croissant.name,
    );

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

    await waitForInventory(
      isolatedClient,
      INVENTORY_ITEMS.croissant.name,
      (snap) => snap.reserved.qty !== beforeCroissant.reserved.qty,
    );
  });

  test("pushes inventory restock updates across open clients via SSE", async ({
    shop,
    openShopClient,
  }) => {
    const clientB = await openShopClient();

    await shop.header.openKitchen();
    await clientB.header.openKitchen();

    const beforeMilk = await clientB.inventory.snapshot(
      INVENTORY_ITEMS.wholeMilk.name,
    );

    await shop.inventory.restock(INVENTORY_ITEMS.wholeMilk.name, 100);

    await expect(shop.notifications.status()).toContainText(/Restocked \+100/i);

    await clientB.inventory.expectQuantities(INVENTORY_ITEMS.wholeMilk.name, {
      physical: beforeMilk.physical.qty + 100,
      sellable: beforeMilk.sellable.qty + 100,
    });
  });
});
