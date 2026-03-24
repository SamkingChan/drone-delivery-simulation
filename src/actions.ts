import { type Order, type SystemConfig } from 'wasp/entities';
import { type CreateOrder, type UpdateOrderStatus, type UpdateSystemConfig } from 'wasp/server/operations';

type CreateOrderArgs = {
  patientAddress: string;
  medicineName: string;
  targetBuildingIndex: number;
  targetFloor: number;
  targetX: number;
  targetY: number;
  targetZ: number;
};

export const createOrder: CreateOrder<CreateOrderArgs, Order> = async (args, context) => {
  console.log('Backend creating order with args:', args);
  try {
    const newOrder = await context.entities.Order.create({
      data: {
        ...args,
        status: 'PENDING'
      }
    });
    console.log('Order created in DB:', newOrder.id);
    return newOrder;
  } catch (e) {
    console.error('BACKEND DB ERROR:', e);
    throw e;
  }
};

type UpdateOrderStatusArgs = {
  id: string;
  status: string;
};

export const updateOrderStatus: UpdateOrderStatus<UpdateOrderStatusArgs, Order> = async ({ id, status }, context) => {
  return context.entities.Order.update({
    where: { id },
    data: { status }
  });
};

type UpdateSystemConfigArgs = {
  weatherType?: string;
  windStrength?: number;
  dayNightCycle?: number;
};

export const updateSystemConfig: UpdateSystemConfig<UpdateSystemConfigArgs, SystemConfig> = async (args, context) => {
  const config = await context.entities.SystemConfig.findFirst();
  if (!config) {
    return context.entities.SystemConfig.create({
      data: {
        weatherType: args.weatherType || 'CLEAR',
        windStrength: args.windStrength || 0,
        dayNightCycle: args.dayNightCycle || 12
      }
    });
  }
  return context.entities.SystemConfig.update({
    where: { id: config.id },
    data: args
  });
};
