import type { Inventory, MenuItem } from "@coffee-shop/api/domain";
import { SPECIES_CONFIGS } from "./species";
import {
  convertFromUsdCents,
  formatCurrencyAmount,
  isMenuItemAllowedForSpecies,
} from "./utils";
import type { Customer } from "./customer";
import { Badge, Button, Card } from "../primitives";

const getMaxMakeableQty = (
  item: MenuItem,
  inventoryById: Map<string, Inventory[number]>,
): number | null => {
  if (inventoryById.size === 0) return null;

  let minQty = Number.POSITIVE_INFINITY;
  for (const line of item.recipe) {
    const ing = inventoryById.get(line.inventoryItemId);
    if (!ing) return 0;
    const sellable = Math.max(0, ing.physicalQty - ing.reservedQty);
    minQty = Math.min(minQty, Math.floor(sellable / line.qty));
  }

  return Number.isFinite(minQty) ? minQty : 0;
};

type OrderMenuCardProps = {
  customer: Customer;
  menu: MenuItem[];
  inventoryById: Map<string, Inventory[number]>;
  cartTotal: number;
  hasActiveItems: boolean;
  isSubmitting: boolean;
  onSetQty: (item: MenuItem, nextQty: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  onWalkAway: () => void;
};

export const OrderMenuCard = ({
  customer,
  menu,
  inventoryById,
  cartTotal,
  hasActiveItems,
  isSubmitting,
  onSetQty,
  onSubmit,
  onWalkAway,
}: OrderMenuCardProps) => (
  <Card aria-label="Order Builder">
    <form aria-label="Order menu" onSubmit={onSubmit} className="space-y-3">
      <h3 className="border-b border-border pb-1.5 text-sm font-semibold">
        {SPECIES_CONFIGS[customer.species].menuTitle}
      </h3>
      <ul
        aria-label={SPECIES_CONFIGS[customer.species].menuTitle}
        className="divide-y divide-border"
      >
        {menu
          .filter((item) => isMenuItemAllowedForSpecies(item, customer.species))
          .map((item) => {
            const qty =
              customer.items.find((line) => line.menuItemId === item.id)?.qty ??
              0;
            const unitPrice = convertFromUsdCents(
              item.priceCents,
              customer.currency,
            );
            const maxMakeable = getMaxMakeableQty(item, inventoryById);
            const outOfStock = maxMakeable !== null && maxMakeable <= 0;

            return (
              <li
                key={item.id}
                aria-label={item.name}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.name}</span>
                    {outOfStock && <Badge tone="danger">Out of stock</Badge>}
                  </div>
                  <div className="text-xs text-muted">
                    {formatCurrencyAmount(unitPrice, customer.currency)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="xs"
                    onClick={() => onSetQty(item, qty - 1)}
                    disabled={qty === 0 || isSubmitting}
                  >
                    -
                  </Button>
                  <output
                    aria-label={`Quantity for ${item.name}`}
                    className="w-6 text-center text-sm tabular-nums"
                  >
                    {qty}
                  </output>
                  <Button
                    size="xs"
                    onClick={() => onSetQty(item, qty + 1)}
                    disabled={isSubmitting}
                  >
                    +
                  </Button>
                </div>
              </li>
            );
          })}
      </ul>

      <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
        <span>
          Cart Total:{" "}
          <strong data-testid="cart-total">
            {formatCurrencyAmount(cartTotal, customer.currency)}
          </strong>
        </span>
      </div>

      <div className="flex gap-2">
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!hasActiveItems || isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Placing Order..." : "Submit Order"}
        </Button>
        <Button
          variant="default"
          size="md"
          disabled={isSubmitting}
          onClick={onWalkAway}
        >
          Walk Away
        </Button>
      </div>
    </form>
  </Card>
);
