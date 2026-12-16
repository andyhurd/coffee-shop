import EventEmitter from "events";
import { getShopState } from "./getShopState";
import type { ShopState } from "./ShopRepository";

const storeEventEmitter = new EventEmitter();

export const subscribe = (callback: (shopState: ShopState) => void) => {
  const listener = async () => {
    const shopState = await getShopState();
    callback(shopState);
  };
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  storeEventEmitter.on("update", listener);
  return () => {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    storeEventEmitter.off("update", listener);
  };
};

export const notify = () => {
  storeEventEmitter.emit("update");
};
