import { Order } from '../../database/models/Order';

export function formatOrder(o: Order) {
  const formatted = {
    id: o.id,
    number: o.number,
    userId: o.userId,
    status: o.status,
    total: o.total,
    currency: o.currency,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    deletedAt: o.deletedAt ?? null,
  };

  // Include user data if it exists
  if (o.user) {
    (formatted as any).user = o.user;
  }

  return formatted;
}

export function formatOrderList(list: Order[]) {
  return list.map(formatOrder);
}
