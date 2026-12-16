import type {
  ApiResult,
  Orders,
  OrderStatus,
  TransitionOrderErrorResponse,
  TransitionOrderResponse,
} from "@coffee-shop/api/domain";
import { useMemo, useState } from "react";
import { OrderQueueItem } from "./OrderQueueItem";
import { Button, Card } from "../primitives";

type FilterGroup = {
  name: string;
  statuses: OrderStatus[];
};

type FilterGroups = {
  [groupName: string]: FilterGroup;
};

const filterGroups: FilterGroups = {
  Active: {
    name: "Active",
    statuses: ["pending", "preparing"],
  },
  Completed: {
    name: "Completed",
    statuses: ["completed"],
  },
  Cancelled: {
    name: "Cancelled",
    statuses: ["cancelled"],
  },
};

type OrderQueueProps = {
  orders: Orders;
  transitionOrder: (
    orderId: string,
    nextStatus: OrderStatus,
  ) => Promise<
    ApiResult<TransitionOrderResponse, TransitionOrderErrorResponse>
  >;
};

export const OrderQueue = ({ orders, transitionOrder }: OrderQueueProps) => {
  const [activeFilterGroup, setActiveFilterGroup] = useState<FilterGroup>(
    filterGroups.Active,
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter((order) =>
        activeFilterGroup.statuses.includes(order.status),
      ),
    [orders, activeFilterGroup],
  );

  return (
    <Card className="space-y-3">
      <section aria-label="Order Queue" className="space-y-3">
        <div className="flex items-center gap-2">
          {Object.values(filterGroups).map((group) => (
            <Button
              key={group.name}
              variant={
                activeFilterGroup.name === group.name ? "primary" : "default"
              }
              onClick={() => setActiveFilterGroup(group)}
            >
              {group.name}
            </Button>
          ))}
        </div>
        <h2 className="font-semibold">
          {activeFilterGroup.name} Orders ({filteredOrders.length})
        </h2>

        {filteredOrders.length === 0 ? (
          <p className="text-sm opacity-70">
            No {activeFilterGroup.name} orders.
          </p>
        ) : (
          <ul className="space-y-2">
            {filteredOrders.map((order) => (
              <OrderQueueItem
                key={order.id}
                order={order}
                transitionOrder={transitionOrder}
              />
            ))}
          </ul>
        )}
      </section>
    </Card>
  );
};
