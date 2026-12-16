import { resetShop } from "./resetShop";
import { getShopState } from "./getShopState";
import { adjustStock } from "./adjustStock";
import type { ShopRepository } from "./ShopRepository";
import { placeOrder } from "./placeOrder";
import { subscribe } from "./events";
import { transitionOrder } from "./transitionOrder";
export type { ShopState } from "./ShopRepository";
export * from "./errors";

export const shopRepository: ShopRepository = {
  getShopState,
  adjustStock,
  placeOrder,
  subscribe,
  transitionOrder,
  resetShop,
};
