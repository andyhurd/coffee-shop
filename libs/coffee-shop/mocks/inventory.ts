import type { Inventory, InventoryItem } from "@coffee-shop/api/domain";

export const INVENTORY_ITEMS = {
  espressoBeans: {
    id: "1",
    name: "Espresso Beans",
    unit: "g",
    physicalQty: 2000,
    reservedQty: 0,
  },
  wholeMilk: {
    id: "2",
    name: "Whole Milk",
    unit: "ml",
    physicalQty: 4000,
    reservedQty: 0,
  },
  oatMilk: {
    id: "3",
    name: "Oat Milk",
    unit: "ml",
    physicalQty: 2000,
    reservedQty: 0,
  },
  croissant: {
    id: "4",
    name: "Butter Croissant",
    unit: "each",
    physicalQty: 12,
    reservedQty: 0,
  },
  dogBiscuit: {
    id: "5",
    name: "Dog Biscuit",
    unit: "each",
    physicalQty: 24,
    reservedQty: 0,
  },
  peanutButter: {
    id: "6",
    name: "Peanut Butter",
    unit: "g",
    physicalQty: 500,
    reservedQty: 0,
  },
} as const satisfies Record<string, InventoryItem>;

export const INITIAL_INVENTORY: Inventory = Object.values(INVENTORY_ITEMS);
