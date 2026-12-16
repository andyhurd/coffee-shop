import { coffeeShopService } from "@coffee-shop/api/client";
import { ShopStateContext } from "./ShopContext";
import { useEventsStream } from "./useEventsStream";

export const ShopProvider = ({ children }: { children: React.ReactNode }) => {
  const { shopState } = useEventsStream(
    coffeeShopService.subscribeToShopEvents,
  );

  if (!shopState) {
    return null;
  }

  return (
    <ShopStateContext.Provider value={shopState}>
      {children}
    </ShopStateContext.Provider>
  );
};
