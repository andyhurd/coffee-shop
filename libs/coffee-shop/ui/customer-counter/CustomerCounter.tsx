import { useMemo, useState } from "react";
import type {
  ApiResult,
  Inventory,
  MenuItem,
  PlaceOrderErrorResponse,
  PlaceOrderInput,
  PlaceOrderResponse,
} from "@coffee-shop/api/domain";
import {
  convertFromUsdCents,
  formatCurrencyAmount,
  isMenuItemAllowedForSpecies,
} from "./utils";
import type { Customer } from "./customer";
import { CustomerSetupCard } from "./CustomerSetupCard";
import { CustomerSummaryCard } from "./CustomerSummaryCard";
import { OrderMenuCard } from "./OrderMenuCard";
import { useToast } from "../Toast";

type CustomerCounterProps = {
  menu: MenuItem[];
  inventory?: Inventory;
  placeOrder: (
    input: PlaceOrderInput,
  ) => Promise<ApiResult<PlaceOrderResponse, PlaceOrderErrorResponse>>;
  onOrderPlaced?: () => void;
};

export const CustomerCounter = ({
  menu,
  inventory = [],
  placeOrder,
  onOrderPlaced,
}: CustomerCounterProps) => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { notify } = useToast();

  const menuById = useMemo(
    () => new Map(menu.map((item) => [item.id, item])),
    [menu],
  );

  const inventoryById = useMemo(
    () => new Map(inventory.map((item) => [item.id, item])),
    [inventory],
  );

  const activeItems = useMemo(
    () => (customer ? customer.items.filter((line) => line.qty > 0) : []),
    [customer],
  );

  const cartTotal = useMemo(() => {
    if (!customer) return 0;
    return activeItems.reduce((sum, line) => {
      const item = menuById.get(line.menuItemId);
      if (!item) return sum;
      return (
        sum + convertFromUsdCents(item.priceCents, customer.currency) * line.qty
      );
    }, 0);
  }, [activeItems, customer, menuById]);

  const setQty = (item: MenuItem, nextQty: number) => {
    if (!customer || !isMenuItemAllowedForSpecies(item, customer.species))
      return;
    const safeQty = Math.max(0, Math.floor(nextQty));
    setCustomer((prev) => {
      if (!prev) return prev;
      const existing = prev.items.find((line) => line.menuItemId === item.id);
      const nextItems: Customer["items"] = existing
        ? prev.items.map((line) =>
            line.menuItemId === item.id ? { ...line, qty: safeQty } : line,
          )
        : [
            ...prev.items,
            {
              menuItemId: item.id,
              qty: safeQty,
              nameSnapshot: item.name,
              unitPriceCents: item.priceCents,
            },
          ];

      return {
        ...prev,
        items: nextItems.filter((line) => line.qty > 0),
      };
    });
  };

  const handleWalkAway = (departing: Customer) => {
    notify("warning", `${departing.label} walked away without buying.`);
    setCustomer(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    if (activeItems.length === 0) {
      notify("warning", "Select at least one item or walk away.");
      return;
    }
    if (cartTotal > customer.budget) {
      notify(
        "danger",
        `Insufficient funds: ${customer.label}'s order is ${formatCurrencyAmount(cartTotal, customer.currency)}, but budget is ${formatCurrencyAmount(customer.budget, customer.currency)}.`,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { ok, data } = await placeOrder({
        customerName: customer.label,
        lines: activeItems,
      });
      if (ok) {
        notify(
          "success",
          `Order #${data.order.id} placed for ${customer.label}.`,
        );
        setCustomer(null);
        onOrderPlaced?.();
      } else {
        notify("danger", data.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!customer) {
    return (
      <CustomerSetupCard
        menu={menu}
        onStartOrder={(accepted) => setCustomer(accepted)}
        onWalkAway={handleWalkAway}
      />
    );
  }

  return (
    <div className="space-y-4">
      <CustomerSummaryCard customer={customer} />
      <OrderMenuCard
        customer={customer}
        menu={menu}
        inventoryById={inventoryById}
        cartTotal={cartTotal}
        hasActiveItems={activeItems.length > 0}
        isSubmitting={isSubmitting}
        onSetQty={setQty}
        onSubmit={handleSubmit}
        onWalkAway={() => handleWalkAway(customer)}
      />
    </div>
  );
};
