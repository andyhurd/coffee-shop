import type { Inventory, InventoryItem } from "@coffee-shop/api/domain";
import type { ComponentProps } from "react";
import { InventoryListItem } from "./InventoryListItem";
import { Card } from "../primitives";

interface InventoryListProps {
  inventory: Inventory;
  adjustInventoryItemStock: ComponentProps<
    typeof InventoryListItem
  >["adjustInventoryItemStock"];
}

export const InventoryList = ({
  inventory,
  adjustInventoryItemStock,
}: InventoryListProps) => (
  <Card>
    <section aria-label="Inventory" className="space-y-3">
      <h2 className="border-b border-border pb-2 text-base font-semibold">
        Inventory
      </h2>
      {!inventory.length ? (
        <p className="text-sm text-muted">No inventory items available.</p>
      ) : (
        <ul className="divide-y divide-border">
          {inventory.map((item: InventoryItem) => (
            <InventoryListItem
              key={item.id}
              item={item}
              adjustInventoryItemStock={adjustInventoryItemStock}
            />
          ))}
        </ul>
      )}
    </section>
  </Card>
);
