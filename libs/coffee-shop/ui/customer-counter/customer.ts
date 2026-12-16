import { z } from "zod";
import { OrderLineSchema } from "@coffee-shop/api/domain";

export const CustomerSpeciesSchema = z.enum(["human", "dog"]);
export type CustomerSpecies = z.infer<typeof CustomerSpeciesSchema>;

export const CurrencySchema = z.enum([
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "JPY",
  "STK",
]);
export type Currency = z.infer<typeof CurrencySchema>;

export const CustomerSchema = z.object({
  label: z.string().min(1),
  species: CustomerSpeciesSchema,
  currency: CurrencySchema,
  budget: z.number().nonnegative(),
  items: z.array(OrderLineSchema),
});

export type Customer = z.infer<typeof CustomerSchema>;
