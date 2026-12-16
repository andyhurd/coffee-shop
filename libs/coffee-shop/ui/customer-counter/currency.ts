import type { Currency } from "./customer";

export interface CurrencyConfig {
  /** Multiplier applied to USD cents to get the currency amount */
  rateFromUsdCents: number;
  /** Number of decimal places to round to */
  decimals: 0 | 1 | 2;
  /** Singular and plural labels for non-Intl unit currencies */
  singularLabel?: string;
  pluralLabel?: string;
  /** Optional Intl currency code for standard fiat formatting */
  intlCurrency?: string;
}

// $1.00 (100 cents) = 1.00 USD, ~0.92 EUR, ~0.79 GBP, ~1.36 CAD, ~150 JPY, or 10 sticks (STK)
export const CURRENCY_CONFIGS: Record<Currency, CurrencyConfig> = {
  USD: {
    rateFromUsdCents: 0.01,
    decimals: 2,
    intlCurrency: "USD",
  },
  EUR: {
    rateFromUsdCents: 0.0092,
    decimals: 2,
    intlCurrency: "EUR",
  },
  GBP: {
    rateFromUsdCents: 0.0079,
    decimals: 2,
    intlCurrency: "GBP",
  },
  CAD: {
    rateFromUsdCents: 0.0136,
    decimals: 2,
    intlCurrency: "CAD",
  },
  JPY: {
    rateFromUsdCents: 1.5,
    decimals: 0,
    intlCurrency: "JPY",
  },
  STK: {
    rateFromUsdCents: 0.1,
    decimals: 1,
    singularLabel: "stick",
    pluralLabel: "sticks",
  },
};
