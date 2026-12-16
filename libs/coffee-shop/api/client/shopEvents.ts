import { ShopStateSchema } from "@coffee-shop/api/domain";
import type { ShopState } from "@coffee-shop/api/domain";

export type SubscribeToShopEventsHandlers = {
  onSnapshot: (state: ShopState) => void;
  onOpen?: () => void;
  onError?: () => void;
};

export const subscribeToShopEvents = ({
  onSnapshot,
  onOpen,
  onError,
}: SubscribeToShopEventsHandlers): (() => void) => {
  let closed = false;
  const source = new EventSource("/api/events");

  source.onopen = () => {
    if (!closed) onOpen?.();
  };

  const handleSnapshot = (event: MessageEvent<string>) => {
    if (closed) return;
    let raw: unknown;
    try {
      raw = JSON.parse(event.data);
    } catch {
      return;
    }

    const parsed = ShopStateSchema.safeParse(raw);
    if (!parsed.success) return;
    onSnapshot(parsed.data);
  };

  source.addEventListener("snapshot", handleSnapshot);

  source.onerror = () => {
    if (!closed) onError?.();
  };

  return () => {
    closed = true;
    source.removeEventListener("snapshot", handleSnapshot);
    source.onopen = null;
    source.onerror = null;
    source.close();
  };
};
