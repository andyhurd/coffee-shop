import { adjustStock } from "./adjustStock";
import { placeOrder } from "./placeOrder";
import { resetShop } from "./resetShop";
import { subscribeToShopEvents } from "./shopEvents";
import { transitionOrder } from "./transitionOrder";

export const coffeeShopService = {
  adjustStock,
  placeOrder,
  resetShop,
  subscribeToShopEvents,
  transitionOrder,
};

export type CoffeeShopService = typeof coffeeShopService;
