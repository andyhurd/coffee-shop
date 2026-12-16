import { useContext } from "react";
import { ShopStateContext } from "./ShopContext";

export const useShopState = () => {
  const state = useContext(ShopStateContext);
  if (!state) {
    throw new Error("useShopState must be used within a ShopProvider");
  }
  return state;
};
