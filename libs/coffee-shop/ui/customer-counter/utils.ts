import type { MenuItem } from "@coffee-shop/api/domain";
import { CURRENCY_CONFIGS } from "./currency";
import type { Currency, CustomerSpecies } from "./customer";
import { SPECIES_CONFIGS } from "./species";

export const getCurrenciesForCustomerSpecies = (
  species: CustomerSpecies,
): readonly Currency[] => SPECIES_CONFIGS[species].currencies;

export const getDefaultCurrencyForSpecies = (
  species: CustomerSpecies,
): Currency => SPECIES_CONFIGS[species].defaultCurrency;

export const isMenuItemAllowedForSpecies = (
  item: MenuItem,
  species: CustomerSpecies,
): boolean => item.audience === "all" || item.audience === species;

const currencyFormatters = new Map<string, Intl.NumberFormat>();

const getFormatter = (intlCurrency: string): Intl.NumberFormat => {
  let formatter = currencyFormatters.get(intlCurrency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: intlCurrency,
    });
    currencyFormatters.set(intlCurrency, formatter);
  }
  return formatter;
};

const roundToDecimals = (value: number, decimals: 0 | 1 | 2): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export const convertFromUsdCents = (
  usdCents: number,
  currency: Currency,
): number => {
  const config = CURRENCY_CONFIGS[currency];
  const raw = usdCents * config.rateFromUsdCents;
  return roundToDecimals(raw, config.decimals);
};

export const formatCurrencyAmount = (
  amount: number,
  currency: Currency,
): string => {
  const config = CURRENCY_CONFIGS[currency];
  const rounded = roundToDecimals(amount, config.decimals);

  if (config.intlCurrency) {
    return getFormatter(config.intlCurrency).format(rounded);
  }

  const singular = config.singularLabel ?? currency;
  const plural = config.pluralLabel ?? `${singular}s`;
  return `${rounded} ${rounded === 1 ? singular : plural}`;
};
