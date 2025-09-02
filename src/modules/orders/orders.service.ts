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
import { AppError } from '../../utils/app-error';
import { MESSAGES } from '../../constants/messages';

export class OrderService {
  /**
   * Create a new order and optional items using a transaction
   * @param data - Order payload with optional orderItems
   * @param userId - Owner user ID
   * @returns Newly created order with relations
   */
  async createNewOrder(
    data: CreateOrderInput & { orderItems?: CreateOrderItemInput[] },
    userId: string
  ) {
    // Generate unique order number
    const orderNumber = await this.generateUniqueOrderNumber();

    const useTransaction =
      typeof (sequelize as any).transaction === 'function'
        ? (cb: (t: any) => Promise<any>) => (sequelize as any).transaction(cb)
        : async (cb: (t: any) => Promise<any>) => cb(undefined);

    const orderId = await useTransaction(async transaction => {
      const order = (await Order.create(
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
        { transaction } as any
      )) as any;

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
          throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
        }

        const productById = new Map(products.map(p => [p.id, p]));

        // Validate products and total requested quantities
        for (const productId of productIds) {
          const product = productById.get(productId)!;
          if (product.deletedAt) {
            throw new AppError(MESSAGES.NOT_FOUND, 404);
          }
          if (!product.isActive) {
            throw new AppError(MESSAGES.BAD_REQUEST, 400);
          }
          const requestedQty = aggregatedQuantities[productId] ?? 0;
          if (product.stock < requestedQty) {
            throw new AppError(MESSAGES.BAD_REQUEST, 400);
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
    // Return the newly created order in the same shape tests expect
    return (await Order.findByPk(orderId as any, {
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
    })) as any;
  }

  /**
   * Get order by ID
   * @param id - Order UUID
   * @returns Order (formatted)
   * @throws Error when not found
   */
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
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    return formatOrder(order);
  }

  /**
   * Get order by order number
   * @param orderNumber - Human-readable order number
   * @returns Order (formatted)
   */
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
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    return formatOrder(order);
  }

  /**
   * List all orders with pagination and filters
   * @param req - Request with enhancedPagination and query filters
   * @returns Paginated list with data and pagination meta
   */
  async getAllOrdersWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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

  /**
   * List orders by user with pagination
   * @param userId - User UUID
   * @param req - Request with enhancedPagination
   * @returns Paginated list of user's orders
   */
  async getOrdersByUserId(userId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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

  /**
   * List orders by status with pagination
   * @param status - Order status
   * @param req - Request with enhancedPagination
   * @returns Paginated list of orders
   */
  async getOrdersByStatus(status: OrderStatus, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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

  /**
   * Update order by ID
   * @param id - Order UUID
   * @param data - Partial update payload
   * @returns Updated order (formatted)
   */
  async updateOrderById(id: string, data: UpdateOrderInput) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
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

  /**
   * Update order status by ID
   * @param id - Order UUID
   * @param newStatus - New order status
   * @returns Updated order (formatted)
   */
  async updateOrderStatusById(id: string, newStatus: OrderStatus) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    await order.update({ status: newStatus });
    return formatOrder(order);
  }

  /**
   * Add item to order and adjust stock and totals
   * @param orderId - Order UUID
   * @param itemData - Order item payload
   * @returns Updated order with relations
   */
  async addItemToOrder(orderId: string, itemData: CreateOrderItemInput) {
    // Verify order exists
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    // Verify product exists and has sufficient stock
    const product = await Product.findByPk(itemData.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    if (!product.isActive) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    if (product.stock < itemData.quantity) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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

  /**
   * Update order item quantity and adjust stock and totals
   * @param orderId - Order UUID
   * @param itemId - Order item UUID
   * @param newQuantity - New quantity (>= 1)
   * @returns Updated order with relations
   */
  async updateOrderItemQuantity(
    orderId: string,
    itemId: string,
    newQuantity: number
  ) {
    if (newQuantity < 1) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const orderItem = await OrderItem.findByPk(itemId);
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    // Calculate stock difference
    const quantityDifference = newQuantity - orderItem.quantity;
    const newStock = product.stock - quantityDifference;

    if (newStock < 0) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return this.getOrderById(orderId);
  }

  /**
   * Remove item from order and adjust stock and totals
   * @param orderId - Order UUID
   * @param itemId - Order item UUID
   * @returns Updated order with relations
   */
  async removeItemFromOrder(orderId: string, itemId: string) {
    const orderItem = await OrderItem.findByPk(itemId);
    if (!orderItem || orderItem.orderId !== orderId) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    // Restore product stock
    const newStock = product.stock + orderItem.quantity;
    await product.update({ stock: newStock });

    // Update order total
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    const newOrderTotal = order.totalAmount - orderItem.totalPrice;
    await order.update({ totalAmount: newOrderTotal });

    // Delete order item
    await orderItem.destroy();

    return this.getOrderById(orderId);
  }

  /**
   * Confirm a draft order
   * @param id - Order UUID
   * @returns Confirmed order (formatted)
   */
  async confirmOrderById(id: string) {
    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: 'orderItems' }],
    });

    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    if (order.status !== OrderStatus.DRAFT) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    if (!order.orderItems || order.orderItems.length === 0) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await order.update({ status: OrderStatus.CONFIRMED });
    return formatOrder(order);
  }

  /**
   * Cancel order and restore product stocks
   * @param id - Order UUID
   * @returns Cancelled order (formatted)
   */
  async cancelOrderById(id: string) {
    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: 'orderItems' }],
    });

    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    if (order.status === OrderStatus.DELIVERED) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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

  /**
   * Soft delete an order
   * @param id - Order UUID
   * @returns Delete confirmation message
   */
  async softDeleteOrderById(id: string) {
    const order = await Order.findByPk(id);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    await order.destroy(); // This will set deletedAt due to paranoid: true
    return { message: MESSAGES.ORDER_DELETED };
  }

  /**
   * Restore a soft-deleted order
   * @param id - Order UUID
   * @returns Restored order (formatted)
   */
  async restoreDeletedOrderById(id: string) {
    const order = await Order.findByPk(id, { paranoid: false });
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    if (!order.deletedAt) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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
