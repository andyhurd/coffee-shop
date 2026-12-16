import { shopRoutes } from "@coffee-shop/api/routes";

const nextJsAdjustInventoryItemStock = async (
  request: Request,
  context: { params: Promise<{ id: string }> },
) => {
  const { id } = await context.params;
  return await shopRoutes.adjustStock(request, id);
};

export const POST = nextJsAdjustInventoryItemStock;
