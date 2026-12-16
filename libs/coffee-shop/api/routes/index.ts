import { adjustStock } from "./adjustStock";
import { eventStream } from "./eventStream";
import { placeOrder } from "./placeOrder";
import { resetShop } from "./resetShop";
import { transitionOrder } from "./transitionOrder";

export const shopRoutes = {
  adjustStock,
  eventStream,
  placeOrder,
  resetShop,
  transitionOrder,
};

export type ShopRoutes = typeof shopRoutes;
