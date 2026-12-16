import { useMemo, useState } from "react";
import type { MenuItem } from "@coffee-shop/api/domain";
import { createSimulatedCustomer } from "./createSimulatedCustomer";
import {
  getCurrenciesForCustomerSpecies,
  getDefaultCurrencyForSpecies,
  isMenuItemAllowedForSpecies,
} from "./utils";
import type { Currency, Customer, CustomerSpecies } from "./customer";
import { Button, Card } from "../primitives";

type CustomerSetupCardProps = {
  menu: MenuItem[];
  onStartOrder: (customer: Customer) => void;
  onWalkAway: (customer: Customer) => void;
};

export const CustomerSetupCard = ({
  menu,
  onStartOrder,
  onWalkAway,
}: CustomerSetupCardProps) => {
  const [draft, setDraft] = useState<Customer | null>(null);

  const menuById = useMemo(
    () => new Map(menu.map((item) => [item.id, item])),
    [menu],
  );

  const generateDraft = () => {
    setDraft(createSimulatedCustomer(menu));
  };

  if (!draft) {
    return (
      <Card aria-label="Customer Counter" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-muted">
            No customer at counter
          </h2>
          <Button variant="primary" onClick={generateDraft}>
            Next Customer
          </Button>
        </div>
      </Card>
    );
  }

  const allowedCurrencies = getCurrenciesForCustomerSpecies(draft.species);

  const handleSpeciesChange = (nextSpecies: CustomerSpecies) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const nextAllowedCurrencies =
        getCurrenciesForCustomerSpecies(nextSpecies);
      const nextCurrency = nextAllowedCurrencies.includes(prev.currency)
        ? prev.currency
        : getDefaultCurrencyForSpecies(nextSpecies);

      const nextItems = prev.items.filter((line) => {
        const menuItem = menuById.get(line.menuItemId);
        return menuItem
          ? isMenuItemAllowedForSpecies(menuItem, nextSpecies)
          : false;
      });

      return {
        ...prev,
        species: nextSpecies,
        currency: nextCurrency,
        items: nextItems,
      };
    });
  };

  return (
    <Card aria-label="Customer Counter" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">
          Incoming Customer: {draft.label}
        </h2>
        <Button variant="default" onClick={generateDraft}>
          Random Customer
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Name
          <input
            aria-label="Customer Name"
            type="text"
            value={draft.label}
            onChange={(e) => {
              const label = e.target.value;
              setDraft((prev) => (prev ? { ...prev, label } : prev));
            }}
            className="mt-1 block w-full rounded border border-border bg-surface-muted px-2 py-1 text-foreground"
          />
        </label>

        <label className="block text-sm">
          Customer Type
          <select
            aria-label="Customer Type"
            value={draft.species}
            onChange={(e) =>
              handleSpeciesChange(e.target.value as CustomerSpecies)
            }
            className="mt-1 block w-full rounded border border-border bg-surface-muted px-2 py-1 text-foreground"
          >
            <option value="human">Human</option>
            <option value="dog">Dog</option>
          </select>
        </label>

        <label className="block text-sm">
          Currency
          <select
            aria-label="Currency"
            value={draft.currency}
            onChange={(e) => {
              const currency = e.target.value as Currency;
              setDraft((prev) => (prev ? { ...prev, currency } : prev));
            }}
            className="mt-1 block w-full rounded border border-border bg-surface-muted px-2 py-1 text-foreground"
          >
            {allowedCurrencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency === "STK" ? "Sticks (STK)" : currency}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          Budget
          <input
            aria-label="Budget"
            type="number"
            min={0}
            step="0.5"
            value={draft.budget}
            onChange={(e) => {
              const parsed = Number.parseFloat(e.target.value);
              const budget = Number.isNaN(parsed) ? 0 : parsed;
              setDraft((prev) => (prev ? { ...prev, budget } : prev));
            }}
            className="mt-1 block w-full rounded border border-border bg-surface-muted px-2 py-1 text-foreground"
          />
        </label>
      </div>

      <div className="flex gap-2">
        <Button
          variant="primary"
          size="md"
          disabled={draft.label.trim().length === 0}
          onClick={() => onStartOrder(draft)}
          className="flex-1"
        >
          Start Order
        </Button>
        <Button
          variant="default"
          size="md"
          onClick={() => {
            setDraft(null);
            onWalkAway(draft);
          }}
        >
          Walk Away
        </Button>
      </div>
    </Card>
  );
};
