"use client";

import { coffeeShopService } from "@coffee-shop/api/client";
import { useShopState } from "@coffee-shop/ui/state";
import { InventoryList, OrderQueue, SplitLayout } from "@coffee-shop/ui";

export default function KitchenView() {
  const { inventory, orders } = useShopState();
  const { adjustStock, transitionOrder } = coffeeShopService;

  return (
    <SplitLayout>
      <OrderQueue orders={orders} transitionOrder={transitionOrder} />
      <InventoryList
        inventory={inventory}
        adjustInventoryItemStock={adjustStock}
      />
    </SplitLayout>
  );
}
