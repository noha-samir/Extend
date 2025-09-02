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
import { OrderService } from '../../../modules/orders/orders.service';
import Order, { OrderStatus } from '../../../database/models/Order';
import OrderItem from '../../../database/models/OrderItem';
import Product from '../../../database/models/Product';
import User from '../../../database/models/User';

// Mock the models
jest.mock('../../../database/models/Order');
jest.mock('../../../database/models/OrderItem');
jest.mock('../../../database/models/Product');
jest.mock('../../../database/models/User');

const mockOrder = {
  id: 'test-order-id',
  userId: 'test-user-id',
  orderNumber: 'ORD-2024-001',
  status: OrderStatus.DRAFT,
  totalAmount: 0.0,
  currency: 'USD',
  shippingAddress: '123 Test St',
  billingAddress: '123 Test St',
  notes: 'Test order',
  createdAt: new Date(),
  updatedAt: new Date(),
  update: jest.fn(),
  destroy: jest.fn(),
  restore: jest.fn(),
};

const mockProduct = {
  id: 'test-product-id',
  name: 'Test Product',
  price: 100.0,
  stock: 50,
  isActive: true,
  update: jest.fn(),
};

const mockOrderItem = {
  id: 'test-order-item-id',
  orderId: 'test-order-id',
  productId: 'test-product-id',
  quantity: 2,
  unitPrice: 100.0,
  totalPrice: 200.0,
  update: jest.fn(),
  destroy: jest.fn(),
};

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
};

describe('OrderService', () => {
  let orderService: OrderService;
  let mockRequest: Partial<Request>;

  beforeEach(() => {
    orderService = new OrderService();
    mockRequest = {
      enhancedPagination: {
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      },
      query: {},
    };

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('createNewOrder', () => {
    it('should create a new order successfully', async () => {
      const mockCreateOrder = jest
        .spyOn(Order, 'create')
        .mockResolvedValue(mockOrder as any);
      const mockGenerateOrderNumber = jest
        .spyOn(orderService as any, 'generateUniqueOrderNumber')
        .mockResolvedValue('ORD-2024-001');
      const mockFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue({ ...mockOrder, orderItems: [] } as any);

      const result = await orderService.createNewOrder(
        {
          currency: 'USD',
          shippingAddress: '123 Test St',
          billingAddress: '123 Test St',
          notes: 'Test order',
        },
        'test-user-id'
      );

      expect(mockGenerateOrderNumber).toHaveBeenCalled();
      expect(mockCreateOrder).toHaveBeenCalledWith(
        {
          userId: 'test-user-id',
          orderNumber: 'ORD-2024-001',
          status: OrderStatus.DRAFT,
          totalAmount: 0.0,
          currency: 'USD',
          shippingAddress: '123 Test St',
          billingAddress: '123 Test St',
          notes: 'Test order',
        },
        expect.anything()
      );
      expect(result).toBeDefined();
    });
  });

  describe('getOrderById', () => {
    it('should get order by ID successfully', async () => {
      const mockFindByPk = jest.spyOn(Order, 'findByPk').mockResolvedValue({
        ...mockOrder,
        user: mockUser,
        orderItems: [mockOrderItem],
      } as any);

      const result = await orderService.getOrderById('test-order-id');

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id', {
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
      expect(result).toBeDefined();
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.getOrderById('non-existent-id')
      ).rejects.toThrow('Order not found');
    });
  });

  describe('getOrderByOrderNumber', () => {
    it('should get order by order number successfully', async () => {
      const mockFindOne = jest.spyOn(Order, 'findOne').mockResolvedValue({
        ...mockOrder,
        user: mockUser,
        orderItems: [mockOrderItem],
      } as any);

      const result = await orderService.getOrderByOrderNumber('ORD-2024-001');

      expect(mockFindOne).toHaveBeenCalledWith({
        where: { orderNumber: 'ORD-2024-001' },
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
      expect(result).toBeDefined();
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findOne').mockResolvedValue(null);

      await expect(
        orderService.getOrderByOrderNumber('non-existent-number')
      ).rejects.toThrow('Order not found');
    });
  });

  describe('getAllOrdersWithPagination', () => {
    it('should get all orders with pagination successfully', async () => {
      const mockFindAndCountAll = jest
        .spyOn(Order, 'findAndCountAll')
        .mockResolvedValue({
          count: 1,
          rows: [mockOrder],
        } as any);

      const result = await orderService.getAllOrdersWithPagination(
        mockRequest as Request
      );

      expect(mockFindAndCountAll).toHaveBeenCalled();
      expect(result.data).toBeDefined();
      expect(result.pagination).toBeDefined();
    });

    it('should throw error when pagination not available', async () => {
      const requestWithoutPagination = { query: {} };

      await expect(
        orderService.getAllOrdersWithPagination(
          requestWithoutPagination as Request
        )
      ).rejects.toThrow(/Bad request/i);
    });
  });

  describe('getOrdersByUserId', () => {
    it('should get orders by user ID successfully', async () => {
      const mockFindAndCountAll = jest
        .spyOn(Order, 'findAndCountAll')
        .mockResolvedValue({
          count: 1,
          rows: [mockOrder],
        } as any);

      const result = await orderService.getOrdersByUserId(
        'test-user-id',
        mockRequest as Request
      );

      expect(mockFindAndCountAll).toHaveBeenCalledWith({
        where: { userId: 'test-user-id' },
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
        limit: 10,
        offset: 0,
        order: [['createdAt', 'DESC']] as any,
      });
      expect(result.data).toBeDefined();
      expect(result.pagination).toBeDefined();
    });
  });

  describe('getOrdersByStatus', () => {
    it('should get orders by status successfully', async () => {
      const mockFindAndCountAll = jest
        .spyOn(Order, 'findAndCountAll')
        .mockResolvedValue({
          count: 1,
          rows: [mockOrder],
        } as any);

      const result = await orderService.getOrdersByStatus(
        OrderStatus.CONFIRMED,
        mockRequest as Request
      );

      expect(mockFindAndCountAll).toHaveBeenCalledWith({
        where: { status: OrderStatus.CONFIRMED },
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
        limit: 10,
        offset: 0,
        order: [['createdAt', 'DESC']] as any,
      });
      expect(result.data).toBeDefined();
      expect(result.pagination).toBeDefined();
    });
  });

  describe('updateOrderById', () => {
    it('should update order successfully', async () => {
      const mockFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockUpdate = jest
        .spyOn(mockOrder, 'update')
        .mockResolvedValue(mockOrder as any);

      const result = await orderService.updateOrderById('test-order-id', {
        status: OrderStatus.CONFIRMED,
        notes: 'Updated notes',
      });

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockUpdate).toHaveBeenCalledWith({
        status: OrderStatus.CONFIRMED,
        notes: 'Updated notes',
      });
      expect(result).toBeDefined();
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.updateOrderById('non-existent-id', {})
      ).rejects.toThrow('Order not found');
    });
  });

  describe('updateOrderStatusById', () => {
    it('should update order status successfully', async () => {
      const mockFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockUpdate = jest
        .spyOn(mockOrder, 'update')
        .mockResolvedValue(mockOrder as any);

      const result = await orderService.updateOrderStatusById(
        'test-order-id',
        OrderStatus.CONFIRMED
      );

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockUpdate).toHaveBeenCalledWith({
        status: OrderStatus.CONFIRMED,
      });
      expect(result).toBeDefined();
    });
  });

  describe('addItemToOrder', () => {
    it('should add item to order successfully', async () => {
      const mockOrderFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockProductFindByPk = jest
        .spyOn(Product, 'findByPk')
        .mockResolvedValue(mockProduct as any);
      const mockOrderItemCreate = jest
        .spyOn(OrderItem, 'create')
        .mockResolvedValue(mockOrderItem as any);
      const mockGetOrderById = jest
        .spyOn(orderService, 'getOrderById')
        .mockResolvedValue({} as any);

      const result = await orderService.addItemToOrder('test-order-id', {
        productId: 'test-product-id',
        quantity: 2,
      });

      expect(mockOrderFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockProductFindByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockOrderItemCreate).toHaveBeenCalled();
      expect(mockGetOrderById).toHaveBeenCalledWith('test-order-id');
      expect(result).toBeDefined();
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.addItemToOrder('non-existent-id', {
          productId: 'test-product-id',
          quantity: 2,
        })
      ).rejects.toThrow('Order not found');
    });

    it('should throw error when product not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(mockOrder as any);
      jest.spyOn(Product, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.addItemToOrder('test-order-id', {
          productId: 'non-existent-product-id',
          quantity: 2,
        })
      ).rejects.toThrow('Product not found');
    });

    it('should throw error when product is not active', async () => {
      const inactiveProduct = { ...mockProduct, isActive: false };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(mockOrder as any);
      jest.spyOn(Product, 'findByPk').mockResolvedValue(inactiveProduct as any);

      await expect(
        orderService.addItemToOrder('test-order-id', {
          productId: 'test-product-id',
          quantity: 2,
        })
      ).rejects.toThrow(/Bad request/i);
    });

    it('should throw error when insufficient stock', async () => {
      const lowStockProduct = { ...mockProduct, stock: 1 };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(mockOrder as any);
      jest.spyOn(Product, 'findByPk').mockResolvedValue(lowStockProduct as any);

      await expect(
        orderService.addItemToOrder('test-order-id', {
          productId: 'test-product-id',
          quantity: 2,
        })
      ).rejects.toThrow(/Bad request/i);
    });
  });

  describe('updateOrderItemQuantity', () => {
    it('should update order item quantity successfully', async () => {
      const mockOrderItemFindByPk = jest
        .spyOn(OrderItem, 'findByPk')
        .mockResolvedValue(mockOrderItem as any);
      const mockProductFindByPk = jest
        .spyOn(Product, 'findByPk')
        .mockResolvedValue(mockProduct as any);
      const mockOrderFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockGetOrderById = jest
        .spyOn(orderService, 'getOrderById')
        .mockResolvedValue({} as any);

      const result = await orderService.updateOrderItemQuantity(
        'test-order-id',
        'test-order-item-id',
        3
      );

      expect(mockOrderItemFindByPk).toHaveBeenCalledWith('test-order-item-id');
      expect(mockProductFindByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockOrderFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockGetOrderById).toHaveBeenCalledWith('test-order-id');
      expect(result).toBeDefined();
    });

    it('should throw error when quantity is less than 1', async () => {
      await expect(
        orderService.updateOrderItemQuantity(
          'test-order-id',
          'test-order-item-id',
          0
        )
      ).rejects.toThrow(/Bad request/i);
    });

    it('should throw error when order item not found', async () => {
      jest.spyOn(OrderItem, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.updateOrderItemQuantity(
          'test-order-id',
          'non-existent-item-id',
          3
        )
      ).rejects.toThrow(/not found/i);
    });

    it('should throw error when order item belongs to different order', async () => {
      const wrongOrderItem = { ...mockOrderItem, orderId: 'wrong-order-id' };
      jest
        .spyOn(OrderItem, 'findByPk')
        .mockResolvedValue(wrongOrderItem as any);

      await expect(
        orderService.updateOrderItemQuantity(
          'test-order-id',
          'test-order-item-id',
          3
        )
      ).rejects.toThrow(/not found/i);
    });
  });

  describe('removeItemFromOrder', () => {
    it('should remove item from order successfully', async () => {
      const mockOrderItemFindByPk = jest
        .spyOn(OrderItem, 'findByPk')
        .mockResolvedValue(mockOrderItem as any);
      const mockProductFindByPk = jest
        .spyOn(Product, 'findByPk')
        .mockResolvedValue(mockProduct as any);
      const mockOrderFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockDestroy = jest
        .spyOn(mockOrderItem, 'destroy')
        .mockResolvedValue(undefined as any);
      const mockGetOrderById = jest
        .spyOn(orderService, 'getOrderById')
        .mockResolvedValue({} as any);

      const result = await orderService.removeItemFromOrder(
        'test-order-id',
        'test-order-item-id'
      );

      expect(mockOrderItemFindByPk).toHaveBeenCalledWith('test-order-item-id');
      expect(mockProductFindByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockOrderFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockDestroy).toHaveBeenCalled();
      expect(mockGetOrderById).toHaveBeenCalledWith('test-order-id');
      expect(result).toBeDefined();
    });
  });

  describe('confirmOrderById', () => {
    it('should confirm order successfully', async () => {
      const mockFindByPk = jest.spyOn(Order, 'findByPk').mockResolvedValue({
        ...mockOrder,
        orderItems: [mockOrderItem],
      } as any);
      const mockUpdate = jest
        .spyOn(mockOrder, 'update')
        .mockResolvedValue(mockOrder as any);

      const result = await orderService.confirmOrderById('test-order-id');

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id', {
        include: [{ model: OrderItem, as: 'orderItems' }],
      });
      expect(mockUpdate).toHaveBeenCalledWith({
        status: OrderStatus.CONFIRMED,
      });
      expect(result).toBeDefined();
    });

    it('should throw error when order is not in draft status', async () => {
      const confirmedOrder = { ...mockOrder, status: OrderStatus.CONFIRMED };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(confirmedOrder as any);

      await expect(
        orderService.confirmOrderById('test-order-id')
      ).rejects.toThrow(/Bad request/i);
    });

    it('should throw error when order has no items', async () => {
      const emptyOrder = { ...mockOrder, orderItems: [] };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(emptyOrder as any);

      await expect(
        orderService.confirmOrderById('test-order-id')
      ).rejects.toThrow(/Bad request/i);
    });
  });

  describe('cancelOrderById', () => {
    it('should cancel order successfully', async () => {
      const mockFindByPk = jest.spyOn(Order, 'findByPk').mockResolvedValue({
        ...mockOrder,
        orderItems: [mockOrderItem],
      } as any);
      const mockProductFindByPk = jest
        .spyOn(Product, 'findByPk')
        .mockResolvedValue(mockProduct as any);
      const mockUpdate = jest
        .spyOn(mockOrder, 'update')
        .mockResolvedValue(mockOrder as any);

      const result = await orderService.cancelOrderById('test-order-id');

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id', {
        include: [{ model: OrderItem, as: 'orderItems' }],
      });
      expect(mockUpdate).toHaveBeenCalledWith({
        status: OrderStatus.CANCELLED,
      });
      expect(result).toBeDefined();
    });

    it('should throw error when order is delivered', async () => {
      const deliveredOrder = { ...mockOrder, status: OrderStatus.DELIVERED };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(deliveredOrder as any);

      await expect(
        orderService.cancelOrderById('test-order-id')
      ).rejects.toThrow(/Bad request/i);
    });
  });

  describe('softDeleteOrderById', () => {
    it('should soft delete order successfully', async () => {
      const mockFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(mockOrder as any);
      const mockDestroy = jest
        .spyOn(mockOrder, 'destroy')
        .mockResolvedValue(undefined as any);

      const result = await orderService.softDeleteOrderById('test-order-id');

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id');
      expect(mockDestroy).toHaveBeenCalled();
      expect(result.message).toBe('Order deleted successfully.');
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.softDeleteOrderById('non-existent-id')
      ).rejects.toThrow('Order not found');
    });
  });

  describe('restoreDeletedOrderById', () => {
    it('should restore deleted order successfully', async () => {
      const deletedOrder = { ...mockOrder, deletedAt: new Date() };
      const mockFindByPk = jest
        .spyOn(Order, 'findByPk')
        .mockResolvedValue(deletedOrder as any);
      const mockRestore = jest
        .spyOn(mockOrder, 'restore')
        .mockResolvedValue(undefined as any);

      const result =
        await orderService.restoreDeletedOrderById('test-order-id');

      expect(mockFindByPk).toHaveBeenCalledWith('test-order-id', {
        paranoid: false,
      });
      expect(mockRestore).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should throw error when order not found', async () => {
      jest.spyOn(Order, 'findByPk').mockResolvedValue(null);

      await expect(
        orderService.restoreDeletedOrderById('non-existent-id')
      ).rejects.toThrow('Order not found');
    });

    it('should throw error when order is not deleted', async () => {
      const activeOrder = { ...mockOrder, deletedAt: null };
      jest.spyOn(Order, 'findByPk').mockResolvedValue(activeOrder as any);

      await expect(
        orderService.restoreDeletedOrderById('test-order-id')
      ).rejects.toThrow(/Bad request/i);
    });
  });
});
