import type { Currency, CustomerSpecies } from "./customer";

export interface SpeciesConfig {
  label: string;
  menuTitle: string;
  currencies: readonly Currency[];
  defaultCurrency: Currency;
  simulatedNames: readonly string[];
  browsingBudgetUsdCents: {
    min: number;
    max: number;
  };
}

export const SPECIES_CONFIGS: Record<CustomerSpecies, SpeciesConfig> = {
  human: {
    label: "Human",
    menuTitle: "Bipedal Menu",
    currencies: ["USD", "EUR", "GBP", "CAD", "JPY"],
    defaultCurrency: "USD",
    simulatedNames: [
      "Alex",
      "Maya",
      "Jordan",
      "Sam",
      "Elena",
      "Marcus",
      "Priya",
      "Leo",
      "Nora",
      "Devon",
    ],
    browsingBudgetUsdCents: { min: 300, max: 1800 },
  },
  dog: {
    label: "Dog",
    menuTitle: "Quadruped Menu",
    currencies: ["STK"],
    defaultCurrency: "STK",
    simulatedNames: [
      "Ollie",
      "Cece",
      "Relic",
      "Dublin",
      "Humphrey",
      "Big Dog",
      "Pickles",
      "Clover",
      "Maple",
      "Otis",
    ],
    browsingBudgetUsdCents: { min: 150, max: 600 },
  },
};
