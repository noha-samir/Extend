import { Request } from 'express';
import OrderItem from '../../database/models/OrderItem';
import Order from '../../database/models/Order';
import Product from '../../database/models/Product';
import { buildListOptions } from '../../utils/query';
import { formatOrderItem, formatOrderItemList } from './order-items.formatter';
import { CreateOrderItemInput, UpdateOrderItemInput } from './orders.validator';

export class OrderItemService {
  async createNewOrderItem(data: CreateOrderItemInput, orderId: string) {
    // Verify order exists
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Verify product exists and has sufficient stock
    const product = await Product.findByPk(data.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (!product.isActive) {
      throw new Error('Product is not available');
    }

    if (product.stock < data.quantity) {
      throw new Error('Insufficient product stock');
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

  async getOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id, {
      include: [
        { model: Order, as: 'order' },
        { model: Product, as: 'product' },
      ],
    });

    if (!orderItem) {
      throw new Error('Order item not found');
    }

    return formatOrderItem(orderItem);
  }

  async getAllOrderItemsWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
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

  async getOrderItemsByOrderId(orderId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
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

  async getOrderItemsByProductId(productId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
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

  async updateOrderItemById(id: string, data: UpdateOrderItemInput) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new Error('Order item not found');
    }

    if (data.quantity < 1) {
      throw new Error('Quantity must be at least 1');
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Calculate stock difference
    const quantityDifference = data.quantity - orderItem.quantity;
    const newStock = product.stock - quantityDifference;

    if (newStock < 0) {
      throw new Error('Insufficient product stock');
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
      throw new Error('Order not found');
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return formatOrderItem(orderItem);
  }

  async updateOrderItemQuantityById(id: string, newQuantity: number) {
    if (newQuantity < 1) {
      throw new Error('Quantity must be at least 1');
    }

    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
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
      throw new Error('Order not found');
    }

    const totalDifference =
      newTotalPrice - orderItem.unitPrice * orderItem.quantity;
    const newOrderTotal = order.totalAmount + totalDifference;
    await order.update({ totalAmount: newOrderTotal });

    // Update product stock
    await product.update({ stock: newStock });

    return formatOrderItem(orderItem);
  }

  async removeOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new Error('Order item not found');
    }

    const product = await Product.findByPk(orderItem.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    const order = await Order.findByPk(orderItem.orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Restore product stock
    const newStock = product.stock + orderItem.quantity;
    await product.update({ stock: newStock });

    // Update order total
    const newOrderTotal = order.totalAmount - orderItem.totalPrice;
    await order.update({ totalAmount: newOrderTotal });

    // Delete order item
    await orderItem.destroy();

    return { message: 'Order item removed successfully' };
  }

  async softDeleteOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id);
    if (!orderItem) {
      throw new Error('Order item not found');
    }

    await orderItem.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'Order item deleted successfully' };
  }

  async restoreDeletedOrderItemById(id: string) {
    const orderItem = await OrderItem.findByPk(id, { paranoid: false });
    if (!orderItem) {
      throw new Error('Order item not found');
    }

    if (!orderItem.deletedAt) {
      throw new Error('Order item is not deleted');
    }

    await orderItem.restore();
    return formatOrderItem(orderItem);
  }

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
