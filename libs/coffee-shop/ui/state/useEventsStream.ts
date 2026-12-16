import { useEffect, useState } from "react";
import type { CoffeeShopService } from "@coffee-shop/api/client";
import type { ShopState } from "@coffee-shop/api/domain";

export const useEventsStream = (
  subscribeToShopEvents: CoffeeShopService["subscribeToShopEvents"],
) => {
  const [shopState, setShopState] = useState<ShopState | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(
    () =>
      subscribeToShopEvents({
        onOpen: () => setConnected(true),
        onSnapshot: (snapshot) => setShopState(snapshot),
        onError: () => setConnected(false),
      }),
    [subscribeToShopEvents],
  );

  return { shopState, connected };
};
