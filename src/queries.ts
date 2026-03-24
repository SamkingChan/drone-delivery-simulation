import { type Order, type SystemConfig } from 'wasp/entities';
import { type GetAllOrders, type GetSystemConfig } from 'wasp/server/operations';

export const getAllOrders: GetAllOrders<void, Order[]> = async (args, context) => {
  return context.entities.Order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10
  });
};

export const getSystemConfig: GetSystemConfig<void, SystemConfig> = async (args, context) => {
  let config = await context.entities.SystemConfig.findFirst();
  if (!config) {
    config = await context.entities.SystemConfig.create({
      data: { weatherType: 'CLEAR', windStrength: 0.0, dayNightCycle: 12.0 }
    });
  }
  return config;
};
