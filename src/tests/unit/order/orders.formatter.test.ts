import {
  formatOrder,
  formatOrderList,
} from '../../../modules/orders/orders.formatter';

describe('Order Formatter', () => {
  const mockUser = {
    id: 'test-user-id',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
  };

  const mockOrder = {
    id: 'test-order-id',
    orderNumber: 'ORD-1234567890-abc123',
    userId: 'test-user-id',
    status: 'draft',
    totalAmount: 99.99,
    currency: 'USD',
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
    deletedAt: null,
    user: mockUser,
  } as any;

  describe('formatOrder', () => {
    it('should format single order correctly', () => {
      const formatted = formatOrder(mockOrder);

      expect(formatted).toEqual({
        id: 'test-order-id',
        orderNumber: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: 'draft',
        totalAmount: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        user: mockUser,
      });
    });

    it('should handle null notes', () => {
      const orderWithNullNotes = {
        ...mockOrder,
        notes: null,
      };

      const formatted = formatOrder(orderWithNullNotes);

      expect(formatted.notes).toBe(null);
    });

    it('should handle undefined notes', () => {
      const orderWithUndefinedNotes = {
        ...mockOrder,
        notes: undefined,
      };

      const formatted = formatOrder(orderWithUndefinedNotes);

      expect(formatted.notes).toBeUndefined();
    });

    it('should handle order with different status', () => {
      const orderWithDifferentStatus = {
        ...mockOrder,
        status: 'paid',
      };

      const formatted = formatOrder(orderWithDifferentStatus);

      expect(formatted.status).toBe('paid');
    });
  });

  describe('formatOrderList', () => {
    it('should format order list correctly', () => {
      const orders = [
        mockOrder,
        {
          ...mockOrder,
          id: 'test-order-id-2',
          orderNumber: 'ORD-1234567890-def456',
        },
      ];

      const formatted = formatOrderList(orders);

      expect(formatted).toHaveLength(2);
      expect(formatted[0]).toHaveProperty('id', 'test-order-id');
      expect(formatted[0]).toHaveProperty(
        'orderNumber',
        'ORD-1234567890-abc123'
      );
      expect(formatted[0]).toHaveProperty('userId', 'test-user-id');
      expect(formatted[0]).toHaveProperty('user', mockUser);
      expect(formatted[1]).toHaveProperty('id', 'test-order-id-2');
      expect(formatted[1]).toHaveProperty(
        'orderNumber',
        'ORD-1234567890-def456'
      );
      expect(formatted[1]).toHaveProperty('userId', 'test-user-id');
      expect(formatted[1]).toHaveProperty('user', mockUser);
    });

    it('should return empty array for empty input', () => {
      const formatted = formatOrderList([]);

      expect(formatted).toEqual([]);
    });

    it('should handle single order in list', () => {
      const formatted = formatOrderList([mockOrder]);

      expect(formatted).toHaveLength(1);
      expect(formatted[0]).toEqual({
        id: 'test-order-id',
        orderNumber: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: 'draft',
        totalAmount: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        user: mockUser,
      });
    });

    it('should handle orders with different field values', () => {
      const orders = [
        mockOrder,
        {
          ...mockOrder,
          id: 'test-order-id-2',
          orderNumber: 'ORD-1234567890-def456',
          status: 'paid',
          totalAmount: 199.99,
          currency: 'EUR',
        },
      ];

      const formatted = formatOrderList(orders);

      expect(formatted[0]?.status).toBe('draft');
      expect(formatted[0]?.totalAmount).toBe(99.99);
      expect(formatted[0]?.currency).toBe('USD');
      expect(formatted[1]?.status).toBe('paid');
      expect(formatted[1]?.totalAmount).toBe(199.99);
      expect(formatted[1]?.currency).toBe('EUR');
    });
  });
});
