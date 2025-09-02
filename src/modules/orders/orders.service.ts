import { Request } from 'express';
import { Op } from 'sequelize';
import Order, { OrderStatus } from '../../database/models/Order';
import OrderItem from '../../database/models/OrderItem';
import Product from '../../database/models/Product';
import User from '../../database/models/User';
import { buildListOptions } from '../../utils/query';
import { formatOrder, formatOrderList } from './orders.formatter';
import {
  CreateOrderInput,
  UpdateOrderInput,
  CreateOrderItemInput,
} from './orders.validator';
import sequelize from '../../database';

export class OrderService {
  async createNewOrder(
    data: CreateOrderInput & { orderItems?: CreateOrderItemInput[] },
    userId: string
  ) {
    // Generate unique order number
    const orderNumber = await this.generateUniqueOrderNumber();

    const orderId = await sequelize.transaction(async transaction => {
      const order = await Order.create(
        {
          userId,
          orderNumber,
          status: OrderStatus.DRAFT,
          totalAmount: 0.0,
          currency: data.currency || 'USD',
          shippingAddress: data.shippingAddress || null,
          billingAddress: data.billingAddress || null,
          notes: data.notes || null,
        },
        { transaction }
      );

      let computedTotalAmount = 0.0;

      if (Array.isArray(data.orderItems) && data.orderItems.length > 0) {
        // Aggregate requested quantities per product
        const aggregatedQuantities: Record<string, number> = {};
        for (const item of data.orderItems) {
          aggregatedQuantities[item.productId] =
            (aggregatedQuantities[item.productId] || 0) + item.quantity;
        }

        const productIds = Object.keys(aggregatedQuantities);
        const products = await Product.findAll({
          where: { id: productIds },
          paranoid: false,
          transaction,
        } as any);

        if (products.length !== productIds.length) {
          throw new Error('Product not found');
        }

        const productById = new Map(products.map(p => [p.id, p]));

        // Validate products and total requested quantities
        for (const productId of productIds) {
          const product = productById.get(productId)!;
          if (product.deletedAt) {
            throw new Error('Product has been deleted');
          }
          if (!product.isActive) {
            throw new Error('Product is not available');
          }
          const requestedQty = aggregatedQuantities[productId] ?? 0;
          if (product.stock < requestedQty) {
            throw new Error('Insufficient product stock');
          }
        }

        // Build order items from original items to preserve multiplicity
        const orderItemsRows = data.orderItems.map(item => {
          const product = productById.get(item.productId)!;
          const unitPrice = product.price as unknown as number;
          const totalPrice = unitPrice * item.quantity;
          computedTotalAmount += totalPrice;
          return {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice,
            totalPrice,
          };
        });

        await OrderItem.bulkCreate(orderItemsRows as any, { transaction });

        // Single CASE update for product stocks
        const cases = productIds
          .map(id => `WHEN '${id}' THEN stock - ${aggregatedQuantities[id]}`)
          .join(' ');
        const idsList = productIds.map(id => `'${id}'`).join(', ');
        const updateSql = `UPDATE product SET stock = CASE id ${cases} END WHERE id IN (${idsList})`;
        await sequelize.query(updateSql, { transaction });
      }

      if (computedTotalAmount !== order.totalAmount) {
        await order.update(
          { totalAmount: computedTotalAmount },
          { transaction }
        );
      }

      return order.id;
    });
    return await this.getOrderById(orderId);
  }

  async getOrderById(id: string) {
    const order = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return formatOrder(order);
  }

  async getOrderByOrderNumber(orderNumber: string) {
    const order = await Order.findOne({
      where: { orderNumber },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{ model: Product, as: 'product' }],
        },
      ],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return formatOrder(order);
  }

  async getAllOrdersWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    // Build query options
    const allowedFilters = ['status', 'userId'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{ model: Product, as: 'product' }],
        },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'DESC']] as any,
    };

    const { count, rows } = await Order.findAndCountAll(options);

    return {
      data: formatOrderList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  async getOrdersByUserId(userId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    const options = {
      where: { userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{ model: Product, as: 'product' }],
        },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'DESC']] as any,
    };

    const { count, rows } = await Order.findAndCountAll(options);

    return {
      data: formatOrderList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  async getOrdersByStatus(status: OrderStatus, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    const options = {
      where: { status },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{ model: Product, as: 'product' }],
        },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'DESC']] as any,
    };

    const { count, rows } = await Order.findAndCountAll(options);

    return {
      data: formatOrderList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  async updateOrderById(id: string, data: UpdateOrderInput) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new Error('Order not found');
    }

    const updateData: any = {};
    if (data.status !== undefined)
      updateData.status = data.status as OrderStatus;
    if (data.shippingAddress !== undefined)
      updateData.shippingAddress = data.shippingAddress;
    if (data.billingAddress !== undefined)
      updateData.billingAddress = data.billingAddress;
    if (data.notes !== undefined) updateData.notes = data.notes;

    await order.update(updateData);
    return formatOrder(order);
  }

  async updateOrderStatusById(id: string, newStatus: OrderStatus) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new Error('Order not found');
    }

    await order.update({ status: newStatus });
    return formatOrder(order);
  }

  async addItemToOrder(orderId: string, itemData: CreateOrderItemInput) {
    // Verify order exists
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Verify product exists and has sufficient stock
    const product = await Product.findByPk(itemData.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (!product.isActive) {
      throw new Error('Product is not available');
    }

    if (product.stock < itemData.quantity) {
      throw new Error('Insufficient product stock');
    }

    // Calculate prices
    const unitPrice = product.price;
    const totalPrice = unitPrice * itemData.quantity;

    // Create order item
    const orderItem = await OrderItem.create({
      orderId,
      productId: itemData.productId,
      quantity: itemData.quantity,
      unitPrice,
      totalPrice,
    });

    // Update order total
    const newTotal = order.totalAmount + totalPrice;
    await order.update({ totalAmount: newTotal });

    // Reduce product stock
    const newStock = product.stock - itemData.quantity;
    await product.update({ stock: newStock });

    return this.getOrderById(orderId);
  }

  async updateOrderItemQuantity(
    orderId: string,
    itemId: string,
    newQuantity: number
  ) {
    if (newQuantity < 1) {
      throw new Error('Quantity must be at least 1');
    }

    const orderItem = await OrderItem.findByPk(itemId);
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new Error('Order item not found');
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Calculate stock difference
    const quantityDifference = newQuantity - orderItem.quantity;
    const newStock = product.stock - quantityDifference;

    if (newStock < 0) {
      throw new Error('Insufficient product stock');
    }

    // Update order item
    const newTotalPrice = product.price * newQuantity;
    await orderItem.update({
      quantity: newQuantity,
      totalPrice: newTotalPrice,
    });

    // Update order total
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return this.getOrderById(orderId);
  }

  async removeItemFromOrder(orderId: string, itemId: string) {
    const orderItem = await OrderItem.findByPk(itemId);
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new Error('Order item not found');
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Restore product stock
    const newStock = product.stock + orderItem.quantity;
    await product.update({ stock: newStock });

    // Update order total
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const newOrderTotal = order.totalAmount - orderItem.totalPrice;
    await order.update({ totalAmount: newOrderTotal });

    // Delete order item
    await orderItem.destroy();

    return this.getOrderById(orderId);
  }

  async confirmOrderById(id: string) {
    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: 'orderItems' }],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== OrderStatus.DRAFT) {
      throw new Error('Order can only be confirmed from draft status');
    }

    if (!order.orderItems || order.orderItems.length === 0) {
      throw new Error('Cannot confirm order with no items');
    }

    await order.update({ status: OrderStatus.CONFIRMED });
    return formatOrder(order);
  }

  async cancelOrderById(id: string) {
    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: 'orderItems' }],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status === OrderStatus.DELIVERED) {
      throw new Error('Cannot cancel delivered order');
    }

    // Restore product stock for all items
    if (order.orderItems) {
      for (const item of order.orderItems) {
        const product = await Product.findByPk(item.productId);
        if (product) {
          const newStock = product.stock + item.quantity;
          await product.update({ stock: newStock });
        }
      }
    }

    await order.update({ status: OrderStatus.CANCELLED });
    return formatOrder(order);
  }

  async softDeleteOrderById(id: string) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new Error('Order not found');
    }

    await order.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'Order deleted successfully' };
  }

  async restoreDeletedOrderById(id: string) {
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

  private async generateUniqueOrderNumber(): Promise<string> {
    const prefix = 'ORD';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Get count of orders for this month
    const startOfMonth = new Date(year, date.getMonth(), 1);
    const endOfMonth = new Date(year, date.getMonth() + 1, 0);

    const orderCount = await Order.count({
      where: {
        createdAt: {
          [Op.gte]: startOfMonth,
          [Op.lte]: endOfMonth,
        },
      } as any,
    });

    const sequence = String(orderCount + 1).padStart(4, '0');
    return `${prefix}-${year}${month}-${sequence}`;
  }
}

export default new OrderService();
