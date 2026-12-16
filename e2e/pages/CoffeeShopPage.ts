import { expect, type Locator, type Page } from "@playwright/test";
import type { OrderStatus } from "@coffee-shop/api/domain";
import type { Currency, CustomerSpecies } from "@coffee-shop/ui";

export interface StartCustomerOptions {
  name?: string;
  species?: CustomerSpecies;
  currency?: Currency;
  budget?: number;
}

export type OrderFilterTab = "Active" | "Completed" | "Cancelled";

export interface InventoryColumnValue {
  raw: string;
  qty: number;
  unit: string;
}

export interface InventorySnapshot {
  physical: InventoryColumnValue;
  reserved: InventoryColumnValue;
  sellable: InventoryColumnValue;
}

const parseColumnValue = (rawText: string): InventoryColumnValue => {
  const raw = rawText.trim();
  const [qtyPart = "0", ...unitParts] = raw.split(/\s+/);
  return {
    raw,
    qty: Number.parseInt(qtyPart, 10),
    unit: unitParts.join(" "),
  };
};

export class CoffeeShopPage {
  readonly header = {
    reset: () =>
      this.page.getByRole("button", { name: "Reset Shop Store" }).click(),
    openCashier: () =>
      this.page.getByRole("link", { name: "Cashier", exact: true }).click(),
    openKitchen: () =>
      this.page.getByRole("link", { name: "Kitchen", exact: true }).click(),
  };

  readonly customerForm = {
    open: async () => {
      const nextBtn = this.page.getByRole("button", {
        name: "Next Customer",
        exact: true,
      });
      await expect(nextBtn).toBeVisible();
      await nextBtn.click();
    },

    fill: async ({
      name,
      species,
      currency,
      budget,
    }: StartCustomerOptions = {}) => {
      if (name !== undefined) {
        await this.page.getByLabel("Customer Name").fill(name);
      }
      if (species !== undefined) {
        const customerType = this.page.getByLabel("Customer Type");
        if ((await customerType.inputValue()) !== species) {
          await customerType.selectOption(species);
        }
      }
      if (currency !== undefined) {
        await this.page.getByLabel("Currency").selectOption(currency);
      }
      if (budget !== undefined) {
        await this.page.getByLabel("Budget").fill(String(budget));
      }
    },

    submitButton: () =>
      this.page.getByRole("button", { name: "Start Order", exact: true }),

    submit: () => this.customerForm.submitButton().click(),

    walkAway: () =>
      this.page.getByRole("button", { name: "Walk Away", exact: true }).click(),

    expectEmpty: () =>
      expect(
        this.page.getByRole("heading", { name: "No customer at counter" }),
      ).toBeVisible(),

    expectValues: async ({
      name,
      species,
      currency,
      budget,
    }: StartCustomerOptions) => {
      if (name !== undefined) {
        await expect(this.page.getByLabel("Customer Name")).toHaveValue(name);
      }
      if (species !== undefined) {
        await expect(this.page.getByLabel("Customer Type")).toHaveValue(
          species,
        );
      }
      if (currency !== undefined) {
        await expect(this.page.getByLabel("Currency")).toHaveValue(currency);
      }
      if (budget !== undefined) {
        await expect(this.page.getByLabel("Budget")).toHaveValue(
          String(budget),
        );
      }
    },
  };

  readonly menu = {
    heading: (title: "Bipedal Menu" | "Quadruped Menu") =>
      this.page.getByRole("heading", { name: title }),

    row: (itemName: string): Locator =>
      this.page
        .getByRole("form", { name: "Order menu" })
        .getByRole("listitem", { name: itemName, exact: true }),

    set: async (itemName: string, targetQty: number) => {
      const row = this.menu.row(itemName);
      const current = Number.parseInt(
        await row.getByLabel(`Quantity for ${itemName}`).innerText(),
        10,
      );
      const delta = targetQty - current;
      if (delta > 0) await this.menu.add(itemName, delta);
      if (delta < 0) await this.menu.remove(itemName, -delta);
    },

    add: async (itemName: string, qty = 1) => {
      const inc = this.menu
        .row(itemName)
        .getByRole("button", { name: "+", exact: true });
      for (let i = 0; i < qty; i += 1) {
        await inc.click();
      }
    },

    remove: async (itemName: string, qty = 1) => {
      const dec = this.menu
        .row(itemName)
        .getByRole("button", { name: "-", exact: true });
      for (let i = 0; i < qty; i += 1) {
        await dec.click();
      }
    },

    clear: async () => {
      const rows = this.page
        .getByRole("form", { name: "Order menu" })
        .getByRole("listitem");
      const count = await rows.count();
      for (let i = 0; i < count; i += 1) {
        const dec = rows.nth(i).getByRole("button", { name: "-", exact: true });
        while (await dec.isEnabled()) {
          await dec.click();
        }
      }
    },

    select: async (selections: Record<string, number>) => {
      await this.menu.clear();
      for (const [itemName, qty] of Object.entries(selections)) {
        await this.menu.set(itemName, qty);
      }
    },

    cartTotal: () => this.page.getByTestId("cart-total"),

    submit: async () => {
      const submitBtn = this.page.getByRole("button", { name: "Submit Order" });
      await expect(submitBtn).toBeEnabled();
      await submitBtn.click();
    },
  };

  readonly orders = {
    filter: (tab: OrderFilterTab) =>
      this.page.getByRole("button", { name: tab, exact: true }).click(),

    listItems: (): Locator =>
      this.page
        .getByRole("region", { name: "Order Queue" })
        .getByRole("listitem"),

    row: (summaryText: string | RegExp): Locator =>
      this.orders.listItems().filter({ hasText: summaryText }),

    expectCount: (count: number) =>
      expect(this.orders.listItems()).toHaveCount(count),

    byNumber: (orderNumber: number | string): Locator =>
      this.orders.row(new RegExp(`Order #${orderNumber}(?!\\d)`)),

    expectStatus: (orderRow: Locator, status: OrderStatus) =>
      expect(orderRow).toContainText(new RegExp(`\\b${status}\\b`, "i")),

    startPrep: (orderRow: Locator) =>
      orderRow.getByRole("button", { name: "Prepare" }).click(),

    complete: (orderRow: Locator) =>
      orderRow.getByRole("button", { name: "Complete" }).click(),

    cancel: (orderRow: Locator) =>
      orderRow.getByRole("button", { name: "Cancel" }).click(),
  };

  readonly inventory = {
    card: (ingredientName: string): Locator =>
      this.page
        .getByRole("region", { name: "Inventory" })
        .getByRole("listitem", { name: ingredientName, exact: true }),

    adjust: async (
      ingredientName: string,
      qty: number,
      action: "Restock" | "Waste",
    ) => {
      const card = this.inventory.card(ingredientName);
      const input = card.getByRole("spinbutton", {
        name: `Quantity adjustment for ${ingredientName}`,
      });
      await input.fill(String(qty));

      const button = card.getByRole("button", { name: action, exact: true });
      await expect(button).toBeEnabled();
      await button.click();
    },

    restock: (ingredientName: string, qty: number) =>
      this.inventory.adjust(ingredientName, qty, "Restock"),

    waste: (ingredientName: string, qty: number) =>
      this.inventory.adjust(ingredientName, qty, "Waste"),

    columnValue: async (
      ingredientName: string,
      columnKey: "physical" | "reserved" | "sellable",
    ): Promise<InventoryColumnValue> => {
      const cell = this.inventory
        .card(ingredientName)
        .locator(`[data-column="${columnKey}"]`);
      return parseColumnValue(await cell.innerText());
    },

    snapshot: async (ingredientName: string): Promise<InventorySnapshot> => {
      const [physical, reserved, sellable] = await Promise.all([
        this.inventory.columnValue(ingredientName, "physical"),
        this.inventory.columnValue(ingredientName, "reserved"),
        this.inventory.columnValue(ingredientName, "sellable"),
      ]);

      return {
        physical,
        reserved,
        sellable,
      };
    },

    expectQuantities: async (
      ingredientName: string,
      expected: Partial<Record<"physical" | "reserved" | "sellable", number>>,
      { poll = true }: { poll?: boolean } = {},
    ) => {
      const readQtys = async () => {
        const { physical, reserved, sellable } =
          await this.inventory.snapshot(ingredientName);
        return {
          physical: physical.qty,
          reserved: reserved.qty,
          sellable: sellable.qty,
        };
      };

      if (poll) {
        await expect.poll(readQtys).toMatchObject(expected);
      } else {
        expect(await readQtys()).toMatchObject(expected);
      }
    },
  };

  readonly notifications = {
    region: () => this.page.getByRole("region", { name: "Notifications" }),
    alert: () => this.notifications.region().getByRole("alert").last(),
    status: () => this.notifications.region().getByRole("status").last(),
    dismissLatest: () =>
      this.notifications
        .region()
        .getByRole("button", { name: "Dismiss notification" })
        .last()
        .click(),
  };

  constructor(readonly page: Page) {}

  goto() {
    return this.page.goto("/");
  }
}
