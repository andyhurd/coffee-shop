import type {
  AdjustStockErrorResponse,
  AdjustStockInput,
  AdjustStockResponse,
  ApiResult,
  InventoryItem,
} from "@coffee-shop/api/domain";
import { useCallback, useState } from "react";
import { Badge, Button } from "../primitives";
import { useToast } from "../Toast";

interface InventoryListItemProps {
  item: InventoryItem;
  adjustInventoryItemStock: (
    itemId: string,
    adjustment: AdjustStockInput,
  ) => Promise<ApiResult<AdjustStockResponse, AdjustStockErrorResponse>>;
}

export const InventoryListItem = ({
  item,
  adjustInventoryItemStock,
}: InventoryListItemProps) => {
  const [quantityAdjustment, setQuantityAdjustment] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { notify } = useToast();

  const sellableQty = Math.max(0, item.physicalQty - item.reservedQty);

  const submitAdjustment = useCallback(
    async (event: "restock" | "waste") => {
      if (!Number.isFinite(quantityAdjustment) || quantityAdjustment <= 0) {
        notify("danger", "Enter a quantity greater than zero.");
        return;
      }

      setIsSubmitting(true);

      try {
        const { ok, data } = await adjustInventoryItemStock(item.id, {
          qty: quantityAdjustment,
          event,
        });
        if (!ok) {
          notify("danger", data.error);
          return;
        }
        const qtyLabel =
          item.unit === "each"
            ? `${quantityAdjustment}`
            : `${quantityAdjustment}${item.unit}`;
        setQuantityAdjustment(0);
        notify(
          "success",
          event === "restock"
            ? `Restocked +${qtyLabel} ${item.name}`
            : `Recorded -${qtyLabel} ${item.name} waste`,
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      item.id,
      item.name,
      item.unit,
      quantityAdjustment,
      adjustInventoryItemStock,
      notify,
    ],
  );

  return (
    <li
      aria-label={item.name}
      className="flex flex-col gap-3 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{item.name}</span>
          {sellableQty === 0 && (
            <Badge tone="danger" pill>
              Out of stock
            </Badge>
          )}
        </div>

        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <div>
            <dt className="inline text-muted">Physical: </dt>
            <dd
              data-column="physical"
              className="inline font-mono text-foreground"
            >
              {item.physicalQty} {item.unit}
            </dd>
          </div>
          <div>
            <dt className="inline text-muted">Reserved: </dt>
            <dd
              data-column="reserved"
              className="inline font-mono text-foreground"
            >
              {item.reservedQty} {item.unit}
            </dd>
          </div>
          <div>
            <dt className="inline text-muted">Sellable: </dt>
            <dd
              data-column="sellable"
              className="inline font-mono text-foreground"
            >
              {sellableQty} {item.unit}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={1}
          step={1}
          aria-label={`Quantity adjustment for ${item.name}`}
          placeholder="Qty"
          value={quantityAdjustment || ""}
          disabled={isSubmitting}
          onChange={(e) => {
            const parsed = Number.parseInt(e.target.value, 10);
            setQuantityAdjustment(
              Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
            );
          }}
          className="w-20 rounded border border-border bg-surface-muted px-2.5 py-1.5 text-sm text-foreground"
        />

        <Button
          variant="primary"
          disabled={isSubmitting || quantityAdjustment <= 0}
          onClick={() => submitAdjustment("restock")}
        >
          {isSubmitting ? "Saving..." : "Restock"}
        </Button>

        <Button
          variant="danger"
          disabled={isSubmitting || quantityAdjustment <= 0}
          onClick={() => submitAdjustment("waste")}
        >
          Waste
        </Button>
      </div>
    </li>
  );
};
