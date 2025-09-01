// Mock Sequelize before any imports
jest.mock('sequelize', () => {
  const originalModule = jest.requireActual('sequelize');
  return {
    ...originalModule,
    Sequelize: jest.fn().mockImplementation(() => ({
      define: jest.fn(),
      sync: jest.fn(),
      authenticate: jest.fn(),
    })),
  };
});

// Mock all database models
jest.mock('../../../database/models/User', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
  UserRole: {
    ADMIN: 'admin',
    CLIENT: 'client',
  },
}));

jest.mock('../../../database/models/Order', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
  OrderStatus: {
    DRAFT: 'draft',
    PENDING: 'pending',
    PAID: 'paid',
    CANCELLED: 'cancelled',
  },
}));

jest.mock('../../../database/models/Product', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
}));

jest.mock('../../../database/models/OrderItem', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
}));

jest.mock('../../../database/index', () => ({
  __esModule: true,
  default: {
    sync: jest.fn(),
    authenticate: jest.fn(),
  },
}));

jest.mock('../../../utils/query', () => ({
  buildListOptions: jest.fn(() => ({ where: {}, order: [] })),
}));

import { Request } from 'express';
import orderService from '../../../modules/orders/orders.service';
import Order, { OrderStatus } from '../../../database/models/Order';
import User from '../../../database/models/User';
import {
  CreateOrderClientInput,
  UpdateOrderClientInput,
  CreateOrderAdminInput,
  UpdateOrderAdminInput,
} from '../../../modules/orders/orders.validator';

const mockUser = {
  id: 'test-user-id',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
};

const mockOrder = {
  id: 'test-order-id',
  number: 'ORD-1234567890-abc123',
  userId: 'test-user-id',
  status: OrderStatus.DRAFT,
  total: 99.99,
  currency: 'USD',
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: null,
  user: mockUser,
  update: jest.fn(),
  destroy: jest.fn(),
  restore: jest.fn(),
};

describe('OrderService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Create a fresh mockOrder for each test without user data
    const freshMockOrder = {
      id: 'test-order-id',
      number: 'ORD-1234567890-abc123',
      userId: 'test-user-id',
      status: OrderStatus.DRAFT,
      total: 99.99,
      currency: 'USD',
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
      deletedAt: null,
      update: jest.fn().mockImplementation(updateData => {
        Object.assign(freshMockOrder, updateData);
        return Promise.resolve({
          ...freshMockOrder,
        });
      }),
      restore: jest.fn().mockImplementation(() => {
        (freshMockOrder as any).deletedAt = null;
        return Promise.resolve({
          ...freshMockOrder,
        });
      }),
      destroy: jest.fn(),
    };

    (Order.create as jest.Mock).mockImplementation(data => {
      return Promise.resolve({
        ...freshMockOrder,
        ...data,
      });
    });
    (Order.findByPk as jest.Mock).mockResolvedValue(freshMockOrder);
    (Order.findOne as jest.Mock).mockResolvedValue(freshMockOrder);
    (Order.findAndCountAll as jest.Mock).mockResolvedValue({
      count: 1,
      rows: [mockOrder], // Include user for list operations
    });
  });

  describe('createOrder', () => {
    it('should create order successfully for client', async () => {
      const orderData: CreateOrderClientInput = {
        total: 99.99,
        currency: 'USD',
      };

      const result = await orderService.createOrder(orderData, 'test-user-id');

      expect(Order.create).toHaveBeenCalledWith({
        total: 99.99,
        currency: 'USD',
        userId: 'test-user-id',
        number: expect.stringMatching(/^ORD-\d+-[a-z0-9]+$/),
        status: OrderStatus.DRAFT,
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: expect.stringMatching(/^ORD-\d+-[a-z0-9]+$/),
        userId: 'test-user-id',
        status: OrderStatus.DRAFT,
        total: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should generate unique order number', async () => {
      const orderData: CreateOrderClientInput = {
        total: 99.99,
        currency: 'USD',
      };

      await orderService.createOrder(orderData, 'test-user-id');

      const createCall = (Order.create as jest.Mock).mock.calls[0][0];
      expect(createCall.number).toMatch(/^ORD-\d+-[a-z0-9]+$/);
    });
  });

  describe('createOrderAdmin', () => {
    it('should create order successfully for admin', async () => {
      const orderData: CreateOrderAdminInput = {
        userId: 'test-user-id',
        number: 'ORD-ADMIN-123',
        total: 199.99,
        currency: 'EUR',
        status: 'pending',
      };

      const result = await orderService.createOrderAdmin(orderData);

      expect(Order.create).toHaveBeenCalledWith({
        userId: 'test-user-id',
        number: 'ORD-ADMIN-123',
        total: 199.99,
        currency: 'EUR',
        status: OrderStatus.PENDING,
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-ADMIN-123',
        userId: 'test-user-id',
        status: OrderStatus.PENDING,
        total: 199.99,
        currency: 'EUR',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });
  });

  describe('getOrder', () => {
    it('should return order when found without userId', async () => {
      const result = await orderService.getOrder('test-order-id');

      expect(Order.findOne).toHaveBeenCalledWith({
        where: { id: 'test-order-id' },
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: OrderStatus.DRAFT,
        total: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should return order when found with userId', async () => {
      const result = await orderService.getOrder(
        'test-order-id',
        'test-user-id'
      );

      expect(Order.findOne).toHaveBeenCalledWith({
        where: { id: 'test-order-id', userId: 'test-user-id' },
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: OrderStatus.DRAFT,
        total: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should throw error when order not found', async () => {
      (Order.findOne as jest.Mock).mockResolvedValue(null);

      await expect(orderService.getOrder('non-existent-id')).rejects.toThrow(
        'Order not found'
      );
    });
  });

  describe('listOrders', () => {
    it('should return paginated order list without userId', async () => {
      const mockRequest = {
        pagination: {
          page: 1,
          limit: 10,
          offset: 0,
        },
        query: {},
      } as unknown as Request;

      const result = await orderService.listOrders(mockRequest);

      expect(Order.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        order: [],
        limit: 10,
        offset: 0,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
      });
      expect(result).toEqual({
        data: [
          {
            id: 'test-order-id',
            number: 'ORD-1234567890-abc123',
            userId: 'test-user-id',
            status: OrderStatus.DRAFT,
            total: 99.99,
            currency: 'USD',
            createdAt: new Date('2023-01-01'),
            updatedAt: new Date('2023-01-01'),
            deletedAt: null,
            user: mockUser,
          },
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      });
    });

    it('should return paginated order list with userId filter', async () => {
      const mockRequestWithFilter = {
        pagination: {
          page: 1,
          limit: 10,
          offset: 0,
        },
        query: {},
      } as unknown as Request;

      await orderService.listOrders(mockRequestWithFilter, 'test-user-id');

      expect(Order.findAndCountAll).toHaveBeenCalledWith({
        where: { userId: 'test-user-id' },
        order: [],
        limit: 10,
        offset: 0,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
      });
    });

    it('should throw error when pagination not available', async () => {
      const mockRequest = {} as unknown as Request;

      await expect(orderService.listOrders(mockRequest)).rejects.toThrow(
        'Pagination not available'
      );
    });
  });

  describe('updateOrder', () => {
    it('should update order successfully without userId', async () => {
      const updateData: UpdateOrderClientInput = {
        total: 149.99,
        currency: 'EUR',
      };

      const result = await orderService.updateOrder(
        'test-order-id',
        updateData
      );

      expect(Order.findOne).toHaveBeenCalledWith({
        where: { id: 'test-order-id' },
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: OrderStatus.DRAFT,
        total: 149.99,
        currency: 'EUR',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should update order successfully with userId', async () => {
      const updateData: UpdateOrderClientInput = {
        total: 149.99,
      };

      await orderService.updateOrder(
        'test-order-id',
        updateData,
        'test-user-id'
      );

      expect(Order.findOne).toHaveBeenCalledWith({
        where: { id: 'test-order-id', userId: 'test-user-id' },
      });
    });

    it('should throw error when order not found', async () => {
      (Order.findOne as jest.Mock).mockResolvedValue(null);

      await expect(
        orderService.updateOrder('non-existent-id', { total: 100 })
      ).rejects.toThrow('Order not found');
    });

    it('should throw error when order is deleted', async () => {
      const deletedOrder = {
        ...mockOrder,
        deletedAt: new Date('2023-01-01'),
      };
      (Order.findOne as jest.Mock).mockResolvedValue(deletedOrder);

      await expect(
        orderService.updateOrder('test-order-id', { total: 100 })
      ).rejects.toThrow(
        'Order is deleted by admin; no further actions allowed.'
      );
    });
  });

  describe('updateOrderAdmin', () => {
    it('should update order successfully for admin', async () => {
      const updateData: UpdateOrderAdminInput = {
        userId: 'new-user-id',
        number: 'ORD-NEW-123',
        total: 299.99,
        currency: 'GBP',
        status: 'paid',
      };

      const result = await orderService.updateOrderAdmin(
        'test-order-id',
        updateData
      );

      expect(Order.findByPk).toHaveBeenCalledWith('test-order-id');
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-NEW-123',
        userId: 'new-user-id',
        status: 'paid',
        total: 299.99,
        currency: 'GBP',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should update only provided fields', async () => {
      const updateData: UpdateOrderAdminInput = {
        total: 299.99,
      };

      await orderService.updateOrderAdmin('test-order-id', updateData);
    });

    it('should throw error when order not found', async () => {
      (Order.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        orderService.updateOrderAdmin('non-existent-id', { total: 100 })
      ).rejects.toThrow('Order not found');
    });
  });

  describe('softDeleteOrder', () => {
    it('should soft delete order successfully', async () => {
      const result = await orderService.softDeleteOrder('test-order-id');

      expect(Order.findByPk).toHaveBeenCalledWith('test-order-id');
      expect(result).toEqual({ message: 'Order deleted successfully' });
    });

    it('should throw error when order not found', async () => {
      (Order.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        orderService.softDeleteOrder('non-existent-id')
      ).rejects.toThrow('Order not found');
    });
  });

  describe('restoreOrder', () => {
    it('should restore order successfully', async () => {
      const deletedOrder = {
        ...mockOrder,
        deletedAt: new Date('2023-01-01'),
        user: undefined,
        update: jest.fn().mockImplementation(updateData => {
          Object.assign(deletedOrder, updateData);
          return Promise.resolve({
            ...deletedOrder,
            user: undefined,
          });
        }),
        restore: jest.fn().mockImplementation(() => {
          (deletedOrder as any).deletedAt = null;
          return Promise.resolve({
            ...deletedOrder,
            user: undefined,
          });
        }),
        destroy: jest.fn(),
      };
      (Order.findByPk as jest.Mock).mockResolvedValue(deletedOrder);

      const result = await orderService.restoreOrder('test-order-id');

      expect(Order.findByPk).toHaveBeenCalledWith('test-order-id', {
        paranoid: false,
      });
      expect(result).toEqual({
        id: 'test-order-id',
        number: 'ORD-1234567890-abc123',
        userId: 'test-user-id',
        status: OrderStatus.DRAFT,
        total: 99.99,
        currency: 'USD',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should throw error when order not found', async () => {
      (Order.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        orderService.restoreOrder('non-existent-id')
      ).rejects.toThrow('Order not found');
    });

    it('should throw error when order is not deleted', async () => {
      await expect(orderService.restoreOrder('test-order-id')).rejects.toThrow(
        'Order is not deleted'
      );
    });
  });
});
