import type {
  InventoryItem,
  Order,
  PlaceOrderInput,
  ShopState,
  StockAdjustmentEvent,
  TransitionOrderInput,
} from "@coffee-shop/api/domain";

export type { ShopState };

export interface ShopRepository {
  getShopState: () => Promise<ShopState>;
  adjustStock: (
    id: string,
    qty: number,
    event: StockAdjustmentEvent,
  ) => Promise<InventoryItem>;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  transitionOrder: (id: string, input: TransitionOrderInput) => Promise<Order>;
  subscribe: (callback: (shopState: ShopState) => void) => () => void;
  resetShop: () => Promise<void>;
}
