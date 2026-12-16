import type { Menu, MenuItem } from "@coffee-shop/api/domain";
import { INVENTORY_ITEMS } from "./inventory";

export const MENU_ITEMS: Record<string, MenuItem> = {
  espresso: {
    id: "1",
    name: "Double Espresso",
    priceCents: 350,
    audience: "human",
    recipe: [{ inventoryItemId: INVENTORY_ITEMS.espressoBeans.id, qty: 18 }],
  },
  latte: {
    id: "2",
    name: "Caffè Latte",
    priceCents: 500,
    audience: "human",
    recipe: [
      { inventoryItemId: INVENTORY_ITEMS.espressoBeans.id, qty: 18 },
      { inventoryItemId: INVENTORY_ITEMS.wholeMilk.id, qty: 240 },
    ],
  },
  croissant: {
    id: "3",
    name: "Butter Croissant",
    priceCents: 425,
    audience: "human",
    recipe: [{ inventoryItemId: INVENTORY_ITEMS.croissant.id, qty: 1 }],
  },
  oatSteamer: {
    id: "4",
    name: "Warm Oat Steamer",
    priceCents: 300,
    audience: "all",
    recipe: [{ inventoryItemId: INVENTORY_ITEMS.oatMilk.id, qty: 180 }],
  },
  puppuccino: {
    id: "5",
    name: "Puppuccino",
    priceCents: 250,
    audience: "dog",
    recipe: [{ inventoryItemId: INVENTORY_ITEMS.oatMilk.id, qty: 120 }],
  },
  dogBiscuit: {
    id: "6",
    name: "Crunchy Barkscuit",
    priceCents: 200,
    audience: "dog",
    recipe: [{ inventoryItemId: INVENTORY_ITEMS.dogBiscuit.id, qty: 1 }],
  },
  pbPupCup: {
    id: "7",
    name: "Peanut Butter Pup Cup",
    priceCents: 325,
    audience: "dog",
    recipe: [
      { inventoryItemId: INVENTORY_ITEMS.oatMilk.id, qty: 90 },
      { inventoryItemId: INVENTORY_ITEMS.peanutButter.id, qty: 30 },
    ],
  },
};

export const INITIAL_MENU: Menu = Object.values(MENU_ITEMS);
