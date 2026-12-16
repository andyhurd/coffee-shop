import { shopRepository } from "@coffee-shop/persistence";

const formatSseEvent = (eventName: string, payload: unknown): string =>
  `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;

export const eventStream = async (request: Request) => {
  const encoder = new TextEncoder();

  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start: (controller) => {
      let closed = false;
      let keepaliveTimer: ReturnType<typeof setInterval> | undefined;

      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          teardown();
        }
      };

      const teardown = () => {
        if (closed) return;
        closed = true;
        if (keepaliveTimer) {
          clearInterval(keepaliveTimer);
          keepaliveTimer = undefined;
        }
        unsubscribe();
        request.signal.removeEventListener("abort", teardown);
        try {
          controller.close();
        } catch {
          // Stream may already be closed
        }
      };

      const pushCurrentSnapshot = async () => {
        const payload = await shopRepository.getShopState();
        send(formatSseEvent("snapshot", payload));
      };

      // Subscribe before sending initial snapshot so no update between read and send is missed
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      const unsubscribe = shopRepository.subscribe(() => pushCurrentSnapshot());
      request.signal.addEventListener("abort", teardown, { once: true });

      void pushCurrentSnapshot();

      // heartbeat for the sse via heroku
      keepaliveTimer = setInterval(() => {
        send(": keepalive\n\n");
      }, 20000);

      cleanup = teardown;
    },
    cancel: () => {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
};
