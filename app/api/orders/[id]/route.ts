import { shopRoutes } from "@coffee-shop/api/routes";

const nextJsUpdateOrderStatus = async (
  request: Request,
  context: { params: Promise<{ id: string }> },
) => {
  const { id } = await context.params;
  return await shopRoutes.transitionOrder(request, id);
};

export const PATCH = nextJsUpdateOrderStatus;
