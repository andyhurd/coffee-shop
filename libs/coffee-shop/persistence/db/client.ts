import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

import type { SqliteDb } from "./runInTransaction";
import { seedInitialData } from "./seedInitialData";

const DEFAULT_DB_PATH = path.resolve(process.cwd(), "data/coffee-shop.sqlite");

type DbGlobal = typeof globalThis & {
  __coffeeShopDb?: Database.Database;
  __coffeeShopDbPath?: string;
};

const dbGlobal = globalThis as DbGlobal;

const resolveDbPath = (): string => {
  const configured = process.env.COFFEE_SHOP_DB_PATH?.trim();
  return configured ? path.resolve(configured) : DEFAULT_DB_PATH;
};

const SCHEMA_PATH = path.resolve(process.cwd(), "data/schema.sql");
let cachedSchemaSql: string | undefined;

const getSchemaSql = (): string => {
  if (!cachedSchemaSql) {
    cachedSchemaSql = fs.readFileSync(SCHEMA_PATH, "utf8");
  }
  return cachedSchemaSql;
};

const ensureSchema = (db: Database.Database): void => {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);

  db.exec(getSchemaSql());

  const menuColumns = db.pragma("table_info(menu_items)") as Array<{
    name: string;
  }>;
  if (!menuColumns.some((col) => col.name === "audience")) {
    db.exec(
      "ALTER TABLE menu_items ADD COLUMN audience TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('human', 'dog', 'all'))",
    );
  }

  const orderColumns = db.pragma("table_info(orders)") as Array<{
    name: string;
  }>;
  if (!orderColumns.some((col) => col.name === "customer_name")) {
    db.exec(
      "ALTER TABLE orders ADD COLUMN customer_name TEXT NOT NULL DEFAULT 'Guest'",
    );
  }
};

export const getDb = (): SqliteDb => {
  const targetPath = resolveDbPath();

  if (dbGlobal.__coffeeShopDb && dbGlobal.__coffeeShopDbPath === targetPath) {
    return dbGlobal.__coffeeShopDb as unknown as SqliteDb;
  }

  if (targetPath !== ":memory:") {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new Database(targetPath);
  ensureSchema(db);
  seedInitialData(db as unknown as SqliteDb);

  dbGlobal.__coffeeShopDb = db;
  dbGlobal.__coffeeShopDbPath = targetPath;

  return db as unknown as SqliteDb;
};
