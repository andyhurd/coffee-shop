import { formatCurrencyAmount } from "./utils";
import type { Customer } from "./customer";
import { SPECIES_CONFIGS } from "./species";
import { Badge, Card } from "../primitives";

type CustomerSummaryCardProps = {
  customer: Customer;
};

export const CustomerSummaryCard = ({ customer }: CustomerSummaryCardProps) => (
  <Card aria-label="Active Customer">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-semibold">Customer: {customer.label}</h2>
      <div className="flex items-center gap-2">
        <Badge tone={customer.species === "dog" ? "warning" : "info"}>
          {SPECIES_CONFIGS[customer.species].label}
        </Badge>
        <Badge tone="neutral">
          Budget: {formatCurrencyAmount(customer.budget, customer.currency)}
        </Badge>
      </div>
    </div>
  </Card>
);
