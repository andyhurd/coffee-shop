import { test as base } from "@playwright/test";

import { CoffeeShopApi } from "../helpers/CoffeeShopApi";
import { CoffeeShopPage } from "../pages/CoffeeShopPage";

export type OpenShopClientOptions = {
  isolatedContext?: boolean;
};

type ShopFixtures = {
  api: CoffeeShopApi;
  shop: CoffeeShopPage;
  openShopClient: (options?: OpenShopClientOptions) => Promise<CoffeeShopPage>;
};

export const test = base.extend<ShopFixtures>({
  api: async ({ request }, callback) => {
    await callback(new CoffeeShopApi(request));
  },

  shop: async ({ page, api }, callback) => {
    await api.reset();

    const shop = new CoffeeShopPage(page);
    await shop.goto();
    await callback(shop);
  },

  openShopClient: async ({ page, browser }, callback) => {
    const extraContexts: Array<Awaited<ReturnType<typeof browser.newContext>>> =
      [];

    const openShopClient = async ({ isolatedContext = false } = {}) => {
      const targetPage = isolatedContext
        ? await (async () => {
            const context = await browser.newContext();
            extraContexts.push(context);
            return context.newPage();
          })()
        : await page.context().newPage();

      const client = new CoffeeShopPage(targetPage);
      await client.goto();
      return client;
    };

    await callback(openShopClient);

    for (const context of extraContexts) {
      await context.close();
    }
  },
});
