import { z } from "zod";
import { RecipeLineItemSchema } from "./recipeLineItem";

export const MenuAudienceSchema = z.enum(["human", "dog", "all"]);
export type MenuAudience = z.infer<typeof MenuAudienceSchema>;

export const MenuItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  priceCents: z.number().int().nonnegative(),
  audience: MenuAudienceSchema.default("all"),
  recipe: z.array(RecipeLineItemSchema).min(1),
});

export type MenuItem = z.infer<typeof MenuItemSchema>;
export type Menu = MenuItem[];
