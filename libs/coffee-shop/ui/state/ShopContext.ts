import { createContext } from "react";
import type { ShopState } from "@coffee-shop/api/domain";

export const ShopStateContext = createContext<ShopState | null>(null);
