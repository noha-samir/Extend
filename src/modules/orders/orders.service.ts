import { Request } from 'express';
import Order, { OrderStatus } from '../../database/models/Order';
import User from '../../database/models/User';
import { buildListOptions } from '../../utils/query';
import { formatOrder, formatOrderList } from './orders.formatter';
import {
  CreateOrderClientInput,
  UpdateOrderClientInput,
  CreateOrderAdminInput,
  UpdateOrderAdminInput,
} from './orders.validator';

export class OrderService {
  async createOrder(data: CreateOrderClientInput, userId: string) {
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const orderData: any = {
      total: data.total,
      currency: data.currency,
      userId,
      number: orderNumber,
      status: OrderStatus.DRAFT,
    };

    const order = await Order.create(orderData);

    return formatOrder(order);
  }

  async createOrderAdmin(data: CreateOrderAdminInput) {
    const orderData: any = {
      userId: data.userId,
      number: data.number,
      total: data.total,
      currency: data.currency,
      status: data.status as OrderStatus,
    };

    const order = await Order.create(orderData);
    return formatOrder(order);
  }

  async getOrder(id: string, userId?: string) {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }

    const order = await Order.findOne({ where });
    if (!order) {
      throw new Error('Order not found');
    }

    return formatOrder(order);
  }

  async listOrders(req: Request, userId?: string) {
    const { pagination } = req;
    if (!pagination) {
      throw new Error('Pagination not available');
    }

    const where: any = {};
    if (userId) {
      where.userId = userId;
    }

    // Build query options
    const allowedFilters = ['status', 'currency'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      where: { ...where, ...queryOptions.where },
      limit: pagination.limit,
      offset: pagination.offset,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
    };

    const { count, rows } = await Order.findAndCountAll(options);

    return {
      data: formatOrderList(rows),
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  }

  async updateOrder(id: string, data: UpdateOrderClientInput, userId?: string) {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }

    const order = await Order.findOne({ where });
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.deletedAt) {
      throw new Error('Order is deleted by admin; no further actions allowed.');
    }

    const updateData: any = {};
    if (data.total !== undefined) updateData.total = data.total;
    if (data.currency !== undefined) updateData.currency = data.currency;

    await order.update(updateData);
    return formatOrder(order);
  }

  async updateOrderAdmin(id: string, data: UpdateOrderAdminInput) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new Error('Order not found');
    }

    const updateData: any = {};
    if (data.userId !== undefined) updateData.userId = data.userId;
    if (data.number !== undefined) updateData.number = data.number;
    if (data.total !== undefined) updateData.total = data.total;
    if (data.currency !== undefined) updateData.currency = data.currency;
    if (data.status !== undefined) updateData.status = data.status;

    await order.update(updateData);
    return formatOrder(order);
  }

  async softDeleteOrder(id: string) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new Error('Order not found');
    }

    await order.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'Order deleted successfully' };
  }

  async restoreOrder(id: string) {
    const order = await Order.findByPk(id, { paranoid: false });
    if (!order) {
      throw new Error('Order not found');
    }

    if (!order.deletedAt) {
      throw new Error('Order is not deleted');
    }

    await order.restore();
    return formatOrder(order);
  }
}

export default new OrderService();
