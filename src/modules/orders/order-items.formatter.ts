import OrderItem from '../../database/models/OrderItem';

export interface FormattedOrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
  product?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string | null;
  };
  order?: {
    id: string;
    orderNumber: string;
    status: string;
  };
}

export const formatOrderItem = (orderItem: OrderItem): FormattedOrderItem => {
  const formatted: FormattedOrderItem = {
    id: orderItem.id,
    orderId: orderItem.orderId,
    productId: orderItem.productId,
    quantity: orderItem.quantity,
    unitPrice: orderItem.unitPrice,
    totalPrice: orderItem.totalPrice,
    createdAt: orderItem.createdAt,
    updatedAt: orderItem.updatedAt,
  };

  // Add product information if available
  if (orderItem.product) {
    formatted.product = {
      id: orderItem.product.id,
      name: orderItem.product.name,
      price: orderItem.product.price,
      imageUrl: orderItem.product.imageUrl,
    };
  }

  // Add order information if available
  if (orderItem.order) {
    formatted.order = {
      id: orderItem.order.id,
      orderNumber: orderItem.order.orderNumber,
      status: orderItem.order.status,
    };
  }

  return formatted;
};

export const formatOrderItemList = (
  orderItems: OrderItem[]
): FormattedOrderItem[] => {
  return orderItems.map(formatOrderItem);
};
