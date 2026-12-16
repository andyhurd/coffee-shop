import type { Inventory, Menu } from "@coffee-shop/api/domain";
import { INITIAL_INVENTORY, INITIAL_MENU } from "@coffee-shop/mocks";
import type { SqliteDb, SqliteTx } from "./runInTransaction";
import { runInTransaction } from "./runInTransaction";

export interface SeedData {
  inventory: Inventory;
  menu: Menu;
}

const DEFAULT_SEED: SeedData = {
  inventory: INITIAL_INVENTORY,
  menu: INITIAL_MENU,
};

export const seedInTx = (tx: SqliteTx, seed: SeedData = DEFAULT_SEED): void => {
  const insertInventory = tx.prepare(`
    INSERT OR IGNORE INTO inventory_items (id, name, unit, physical_qty, reserved_qty)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertMenuItem = tx.prepare(`
    INSERT OR IGNORE INTO menu_items (id, name, price_cents, audience)
    VALUES (?, ?, ?, ?)
  `);

  const insertRecipeLine = tx.prepare(`
    INSERT OR IGNORE INTO menu_item_recipes (menu_item_id, inventory_item_id, qty)
    VALUES (?, ?, ?)
  `);

  for (const item of seed.inventory) {
    insertInventory.run(
      item.id,
      item.name,
      item.unit,
      item.physicalQty,
      item.reservedQty,
    );
  }

  for (const menuItem of seed.menu) {
    insertMenuItem.run(
      menuItem.id,
      menuItem.name,
      menuItem.priceCents,
      menuItem.audience,
    );

    for (const line of menuItem.recipe) {
      insertRecipeLine.run(menuItem.id, line.inventoryItemId, line.qty);
    }
  }
};

export const seedInitialData = (db: SqliteDb): void => {
  runInTransaction(db, (tx) => {
    seedInTx(tx);
  });
};
