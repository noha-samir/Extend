import { Request } from 'express';
import OrderItem from '../../database/models/OrderItem';
import Order from '../../database/models/Order';
import Product from '../../database/models/Product';
import { buildListOptions } from '../../utils/query';
import { formatOrderItem, formatOrderItemList } from './order-items.formatter';
import { CreateOrderItemInput, UpdateOrderItemInput } from './orders.validator';
import { AppError } from '../../utils/app-error';
import { MESSAGES } from '../../constants/messages';

export class OrderItemService {
  /**
   * Create a new order item and adjust order total and product stock
   * @param data - Order item payload
   * @param orderId - Parent order ID
   * @returns Created order item (formatted)
   */
  async createNewOrderItem(data: CreateOrderItemInput, orderId: string) {
    // Verify order exists
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    // Verify product exists and has sufficient stock
    const product = await Product.findByPk(data.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    if (!product.isActive) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    if (product.stock < data.quantity) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    // Calculate prices
    const unitPrice = product.price;
    const totalPrice = unitPrice * data.quantity;

    // Create order item
    const orderItem = await OrderItem.create({
      orderId,
      productId: data.productId,
      quantity: data.quantity,
      unitPrice,
      totalPrice,
    });

    // Update order total
    const newTotal = order.totalAmount + totalPrice;
    await order.update({ totalAmount: newTotal });

    // Reduce product stock
    const newStock = product.stock - data.quantity;
    await product.update({ stock: newStock });

    return formatOrderItem(orderItem);
  }

  /**
   * Get order item by ID with related order and product
   * @param id - Order item UUID
   * @returns Order item (formatted)
   */
  async getOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id, {
      include: [
        { model: Order, as: 'order' },
        { model: Product, as: 'product' },
      ],
    });

    if (!orderItem) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    return formatOrderItem(orderItem);
  }

  /**
   * List order items with pagination and filters
   * @param req - Request with enhancedPagination and query filters
   * @returns Paginated list with data and pagination meta
   */
  async getAllOrderItemsWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    // Build query options
    const allowedFilters = ['orderId', 'productId'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      include: [
        { model: Order, as: 'order' },
        { model: Product, as: 'product' },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'DESC']] as any,
    };

    const { count, rows } = await OrderItem.findAndCountAll(options);

    return {
      data: formatOrderItemList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * List order items by order ID
   * @param orderId - Order UUID
   * @param req - Request with enhancedPagination
   * @returns Paginated list of order items
   */
  async getOrderItemsByOrderId(orderId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const options = {
      where: { orderId },
      include: [
        { model: Order, as: 'order' },
        { model: Product, as: 'product' },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'ASC']] as any,
    };

    const { count, rows } = await OrderItem.findAndCountAll(options);

    return {
      data: formatOrderItemList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * List order items by product ID
   * @param productId - Product UUID
   * @param req - Request with enhancedPagination
   * @returns Paginated list of order items
   */
  async getOrderItemsByProductId(productId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const options = {
      where: { productId },
      include: [
        { model: Order, as: 'order' },
        { model: Product, as: 'product' },
      ],
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [['createdAt', 'DESC']] as any,
    };

    const { count, rows } = await OrderItem.findAndCountAll(options);

    return {
      data: formatOrderItemList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * Update order item and adjust stock and totals
   * @param id - Order item UUID
   * @param data - Update payload
   * @returns Updated order item (formatted)
   */
  async updateOrderItemById(id: string, data: UpdateOrderItemInput) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    if (data.quantity < 1) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    // Calculate stock difference
    const quantityDifference = data.quantity - orderItem.quantity;
    const newStock = product.stock - quantityDifference;

    if (newStock < 0) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    // Calculate new total price
    const newTotalPrice = product.price * data.quantity;

    // Update order item
    await orderItem.update({
      quantity: data.quantity,
      totalPrice: newTotalPrice,
    });

    // Update order total
    const order = await Order.findByPk(orderItem.orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return formatOrderItem(orderItem);
  }

  /**
   * Update order item quantity and adjust stock and totals
   * @param id - Order item UUID
   * @param newQuantity - New quantity (>= 1)
   * @returns Updated order item (formatted)
   */
  async updateOrderItemQuantityById(id: string, newQuantity: number) {
    if (newQuantity < 1) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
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

    // Calculate new total price
    const newTotalPrice = product.price * newQuantity;

    // Update order item
    await orderItem.update({
      quantity: newQuantity,
      totalPrice: newTotalPrice,
    });

    // Update order total
    const order = await Order.findByPk(orderItem.orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return formatOrderItem(orderItem);
  }

  /**
   * Remove order item and update stock and totals
   * @param id - Order item UUID
   * @returns Confirmation message
   */
  async removeOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    const order = await Order.findByPk(orderItem.orderId);
    if (!order) {
      throw new AppError(MESSAGES.ORDER_NOT_FOUND, 404);
    }

    // Restore product stock
    const newStock = product.stock + orderItem.quantity;
    await product.update({ stock: newStock });

    // Update order total
    const newOrderTotal = order.totalAmount - orderItem.totalPrice;
    await order.update({ totalAmount: newOrderTotal });

    // Delete order item
    await orderItem.destroy();

    return { message: MESSAGES.ORDER_ITEM_REMOVED };
  }

  /**
   * Soft delete an order item
   * @param id - Order item UUID
   * @returns Delete confirmation message
   */
  async softDeleteOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    await orderItem.destroy(); // This will set deletedAt due to paranoid: true
    return { message: MESSAGES.ORDER_ITEM_DELETED };
  }

  /**
   * Restore a soft-deleted order item
   * @param id - Order item UUID
   * @returns Restored order item (formatted)
   */
  async restoreDeletedOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id, { paranoid: false });
    if (!orderItem) {
      throw new AppError(MESSAGES.NOT_FOUND, 404);
    }

    if (!orderItem.deletedAt) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await orderItem.restore();
    return formatOrderItem(orderItem);
  }

  /**
   * Compute order item summary for an order
   * @param orderId - Order UUID
   * @returns Summary with totals and item details
   */
  async getOrderItemSummary(orderId: string) {
    const orderItems = await OrderItem.findAll({
      where: { orderId },
      include: [{ model: Product, as: 'product' }],
    });

    const summary = {
      totalItems: 0,
      totalAmount: 0,
      items: orderItems.map(item => ({
        productName: item.product?.name || 'Unknown Product',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
    };

    orderItems.forEach(item => {
      summary.totalItems += item.quantity;
      summary.totalAmount += item.totalPrice;
    });

    return summary;
  }
}

export default new OrderItemService();
