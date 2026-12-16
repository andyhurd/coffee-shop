import { getDb, runInTransaction, seedInTx } from "../db";
import { notify } from "./events";

export const resetShop = async (): Promise<void> => {
  const db = getDb();
  return runInTransaction(db, (tx, onCommit) => {
    tx.exec(`
            DELETE FROM order_reservations;
            DELETE FROM order_consumed_requirements;
            DELETE FROM order_lines;
            DELETE FROM orders;
            DELETE FROM menu_item_recipes;
            DELETE FROM menu_items;
            DELETE FROM inventory_items;
        `);
    const hasSeq = tx
      .prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'",
      )
      .get();
    if (hasSeq) {
      tx.exec(
        "DELETE FROM sqlite_sequence WHERE name IN ('orders', 'order_lines', 'order_consumed_requirements', 'order_reservations');",
      );
    }

    seedInTx(tx);
    onCommit(notify);
  });
};
