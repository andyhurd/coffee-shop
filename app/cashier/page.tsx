"use client";

import { coffeeShopService } from "@coffee-shop/api/client";
import { useShopState } from "@coffee-shop/ui/state";
import { CustomerCounter, OrderQueue, SplitLayout } from "@coffee-shop/ui";

export default function CashierView() {
  const { menu, inventory, orders } = useShopState();
  const { placeOrder, transitionOrder } = coffeeShopService;

  return (
    <SplitLayout>
      <CustomerCounter
        menu={menu}
        inventory={inventory}
        placeOrder={placeOrder}
      />
      <OrderQueue orders={orders} transitionOrder={transitionOrder} />
    </SplitLayout>
  );
}
