import { useState } from "react";
import type { ComponentProps } from "react";
import type {
  ApiResult,
  Order,
  OrderStatus,
  TransitionOrderErrorResponse,
  TransitionOrderResponse,
} from "@coffee-shop/api/domain";
import { Badge, Button } from "../primitives";
import type { AlertTone, BadgeTone } from "../primitives";
import { useToast } from "../Toast";

const STATUS_BADGE_TONES: Record<OrderStatus, BadgeTone> = {
  pending: "warning",
  preparing: "info",
  completed: "success",
  cancelled: "neutral",
};

type OrderActionKey = "PREPARE" | "CANCEL" | "COMPLETE";

type ActionConfig = {
  targetStatus: OrderStatus;
  button: {
    label: string;
    variant: ComponentProps<typeof Button>["variant"];
  };
  successToast: {
    tone: AlertTone;
  };
};

const ORDER_ACTIONS: Record<OrderActionKey, ActionConfig> = {
  PREPARE: {
    targetStatus: "preparing",
    button: {
      label: "Prepare",
      variant: "info",
    },
    successToast: {
      tone: "info",
    },
  },
  CANCEL: {
    targetStatus: "cancelled",
    button: {
      label: "Cancel",
      variant: "danger",
    },
    successToast: {
      tone: "warning",
    },
  },
  COMPLETE: {
    targetStatus: "completed",
    button: {
      label: "Complete",
      variant: "success",
    },
    successToast: {
      tone: "success",
    },
  },
};

const ALLOWED_ORDER_ACTIONS: Partial<Record<OrderStatus, ActionConfig[]>> = {
  pending: [ORDER_ACTIONS.PREPARE, ORDER_ACTIONS.CANCEL],
  preparing: [ORDER_ACTIONS.COMPLETE, ORDER_ACTIONS.CANCEL],
};

type OrderQueueItemProps = {
  order: Order;
  transitionOrder: (
    orderId: string,
    nextStatus: OrderStatus,
  ) => Promise<
    ApiResult<TransitionOrderResponse, TransitionOrderErrorResponse>
  >;
};

export const OrderQueueItem = ({
  order,
  transitionOrder,
}: OrderQueueItemProps) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const { notify } = useToast();

  const handleTransition = async (action: ActionConfig) => {
    setIsUpdating(true);
    try {
      const { ok, data } = await transitionOrder(order.id, action.targetStatus);
      if (ok) {
        notify(
          action.successToast.tone,
          `Order #${order.id} (${order.customerName}) → ${action.targetStatus}`,
        );
      } else {
        notify("danger", data.error);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const actions = ALLOWED_ORDER_ACTIONS[order.status] ?? [];

  return (
    <li className="flex items-center justify-between gap-3 rounded border border-border p-2.5 text-sm">
      <div>
        <div className="font-medium">
          Order #{order.id} · {order.customerName} ·{" "}
          <Badge
            tone={STATUS_BADGE_TONES[order.status]}
            pill
            className="font-semibold uppercase"
          >
            {order.status}
          </Badge>{" "}
          · ${(order.totalCents / 100).toFixed(2)}
        </div>
        <div className="text-xs opacity-75">
          {order.lines.map((l) => `${l.qty}× ${l.nameSnapshot}`).join(", ")}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {actions.map((action) => (
          <Button
            key={action.button.label}
            variant={action.button.variant}
            size="xs"
            disabled={isUpdating}
            onClick={() => handleTransition(action)}
          >
            {action.button.label}
          </Button>
        ))}
      </div>
    </li>
  );
};
