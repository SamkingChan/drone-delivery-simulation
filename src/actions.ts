import { type Order, type DisasterSimulation } from 'wasp/entities';
import { type CreateOrder, type UpdateOrderStatus, type ToggleDisaster } from 'wasp/server/operations';

type CreateOrderArgs = {
  patientAddress: string;
  medicineName: string;
};

export const createOrder: CreateOrder<CreateOrderArgs, Order> = async ({ patientAddress, medicineName }, context) => {
  return context.entities.Order.create({
    data: {
      patientAddress,
      medicineName,
      status: 'PENDING_AT_PHARMACY'
    }
  });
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

type ToggleDisasterArgs = {
  id: string;
  isActive: boolean;
};

export const toggleDisaster: ToggleDisaster<ToggleDisasterArgs, DisasterSimulation> = async ({ id, isActive }, context) => {
  return context.entities.DisasterSimulation.update({
    where: { id },
    data: { isActive }
  });
};
