import type {
  InsufficientStockDetails,
  InventoryUnit,
} from "@coffee-shop/api/domain";

const formatUnitQty = (qty: number, unit: InventoryUnit): string =>
  unit === "each" ? `${qty}` : `${qty}${unit}`;

export class InsufficientStockError extends Error {
  constructor(public readonly details: InsufficientStockDetails) {
    super(
      `Not enough ${details.ingredientName}: need ${formatUnitQty(details.needed, details.unit)}, only ${formatUnitQty(details.available, details.unit)} available.`,
    );
    this.name = "InsufficientStockError";
  }
}
