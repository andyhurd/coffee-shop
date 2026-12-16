import type { MenuItem } from "@coffee-shop/api/domain";
import type { Currency, Customer, CustomerSpecies } from "./customer";
import { SPECIES_CONFIGS } from "./species";
import { convertFromUsdCents, isMenuItemAllowedForSpecies } from "./utils";

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickRandom = <T>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)];

const pickItemQty = (): number => {
  const roll = Math.random();
  if (roll < 0.55) return 0;
  if (roll < 0.75) return 1;
  if (roll < 0.88) return 2;
  if (roll < 0.96) return 3;
  return 4;
};

export const createSimulatedCustomer = (menu: MenuItem[]): Customer => {
  const species: CustomerSpecies = pickRandom(["dog", "human"]);
  const speciesConfig = SPECIES_CONFIGS[species];
  const currency: Currency = pickRandom(speciesConfig.currencies);

  const eligibleItems = menu.filter((item) =>
    isMenuItemAllowedForSpecies(item, species),
  );

  const items: Customer["items"] = eligibleItems
    .map((item) => ({
      menuItemId: item.id,
      nameSnapshot: item.name,
      unitPriceCents: item.priceCents,
      qty: pickItemQty(),
    }))
    .filter(({ qty }) => qty);

  const totalUsdCents = items.reduce(
    (sum, line) => sum + line.unitPriceCents * line.qty,
    0,
  );

  // If ordering, set budget range so total sits at 20% (~80% chance they can afford it)
  const budgetUsdCents =
    totalUsdCents > 0
      ? randomInt(
          Math.round(totalUsdCents * 0.8),
          Math.round(totalUsdCents * 1.8),
        )
      : randomInt(
          speciesConfig.browsingBudgetUsdCents.min,
          speciesConfig.browsingBudgetUsdCents.max,
        );
  const budget = convertFromUsdCents(budgetUsdCents, currency);

  const label = pickRandom(speciesConfig.simulatedNames);

  return {
    label,
    species,
    currency,
    budget,
    items,
  };
};
