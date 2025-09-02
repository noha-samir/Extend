import Order, { OrderStatus } from '../../database/models/Order';

export interface FormattedOrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string | null;
  } | null;
}

export interface FormattedOrder {
  id: string;
  userId: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  shippingAddress?: string | null;
  billingAddress?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  orderItems?: FormattedOrderItem[];
}

export const formatOrder = (order: Order): FormattedOrder => {
  const formatted: FormattedOrder = {
    id: order.id,
    userId: order.userId,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount,
    currency: order.currency,
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    notes: order.notes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };

  // Add user information if available
  if (order.user) {
    formatted.user = {
      id: order.user.id,
      email: order.user.email,
      firstName: order.user.firstName,
      lastName: order.user.lastName,
    };
  }

  // Add order items if available
  if (order.orderItems) {
    formatted.orderItems = order.orderItems.map(item => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      product: item.product
        ? {
            id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            imageUrl: item.product.imageUrl,
          }
        : null,
    }));
  }

  return formatted;
};

export const formatOrderList = (orders: Order[]): FormattedOrder[] => {
  return orders.map(formatOrder);
};
