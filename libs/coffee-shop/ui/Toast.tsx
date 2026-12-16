"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Alert } from "./primitives";
import type { AlertTone } from "./primitives";

export type ToastItem = {
  id: number;
  tone: AlertTone;
  text: string;
};

type ToastContextValue = {
  notify: (tone: AlertTone, text: string) => void;
};

const NOOP_TOAST: ToastContextValue = {
  notify: () => {},
};

const ToastContext = createContext<ToastContextValue>(NOOP_TOAST);

export const useToast = () => useContext(ToastContext);

const AUTO_DISMISS_MS = 4500;

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((tone: AlertTone, text: string) => {
    const id = nextIdRef.current++;
    setToasts((prev) => [...prev.slice(-4), { id, tone, text }]);
    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, AUTO_DISMISS_MS);
    timersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      {toasts.length > 0 && (
        <section
          aria-label="Notifications"
          className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto rounded bg-surface shadow-lg"
            >
              <Alert
                tone={toast.tone}
                className="flex items-start justify-between gap-3"
              >
                <span>{toast.text}</span>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(toast.id)}
                  className="shrink-0 opacity-70 hover:opacity-100"
                >
                  ×
                </button>
              </Alert>
            </div>
          ))}
        </section>
      )}
    </ToastContext.Provider>
  );
};
