import { type Order, type DisasterSimulation } from 'wasp/entities';
import { type GetPendingOrders, type GetActiveDisasters } from 'wasp/server/operations';

export const getPendingOrders: GetPendingOrders<void, Order[]> = async (args, context) => {
  return context.entities.Order.findMany({
    where: {
      status: {
        not: 'COMPLETED'
      }
    },
    orderBy: { createdAt: 'asc' }
  });
};

export const getActiveDisasters: GetActiveDisasters<void, DisasterSimulation[]> = async (args, context) => {
  return context.entities.DisasterSimulation.findMany({
    where: { isActive: true }
  });
};
