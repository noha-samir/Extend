import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import orderController from '../../../modules/orders/orders.controller';
import orderService from '../../../modules/orders/orders.service';
import { OrderStatus } from '../../../database/models/Order';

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

// Mock the OrderService
jest.mock('../../../modules/orders/orders.service');

const mockOrderService = orderService as jest.Mocked<typeof orderService>;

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
};

jest.mock('../../../modules/orders/orders.validator', () => ({
  createOrderClientSchema: {
    validate: jest.fn(data => {
      if (data.total <= 0 || data.currency === '') {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
  updateOrderClientSchema: {
    validate: jest.fn(data => {
      if (data.total <= 0 || data.currency === '') {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
  createOrderAdminSchema: {
    validate: jest.fn(data => {
      if (data.userId === 'invalid-uuid' || data.total <= 0) {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
  updateOrderAdminSchema: {
    validate: jest.fn(data => {
      if (data.userId === 'invalid-uuid' || data.total <= 0) {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
}));

describe('OrderController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jsonMock = jest.fn().mockReturnThis();
    statusMock = jest.fn().mockReturnThis();

    mockResponse = {
      status: statusMock,
      json: jsonMock,
    };
  });

  describe('create', () => {
    it('should create order successfully', async () => {
      mockRequest = {
        body: {
          total: 99.99,
          currency: 'USD',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.createOrder.mockResolvedValue(mockOrder);

      await orderController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.createOrder).toHaveBeenCalledWith(
        {
          total: 99.99,
          currency: 'USD',
        },
        'test-user-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        body: {
          total: -10,
          currency: '',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      await orderController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        body: {
          total: 99.99,
          currency: 'USD',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.createOrder.mockRejectedValue(
        new Error('Database error')
      );

      await orderController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Database error',
      });
    });
  });

  describe('createAdmin', () => {
    it('should create order successfully for admin', async () => {
      mockRequest = {
        body: {
          userId: 'test-user-id',
          number: 'ORD-ADMIN-123',
          total: 199.99,
          currency: 'EUR',
          status: OrderStatus.PENDING,
        },
      };

      mockOrderService.createOrderAdmin.mockResolvedValue(mockOrder);

      await orderController.createAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.createOrderAdmin).toHaveBeenCalledWith({
        userId: 'test-user-id',
        number: 'ORD-ADMIN-123',
        total: 199.99,
        currency: 'EUR',
        status: OrderStatus.PENDING,
      });
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        body: {
          userId: 'invalid-uuid',
          total: -10,
        },
      };

      await orderController.createAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
      });
    });
  });

  describe('get', () => {
    it('should return order when found', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.getOrder.mockResolvedValue(mockOrder);

      await orderController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.getOrder).toHaveBeenCalledWith(
        'test-order-id',
        'test-user-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        user: { id: 'test-user-id', role: 'client' },
      };

      await orderController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });

    it('should return 404 when order not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.getOrder.mockRejectedValue(new Error('Order not found'));

      await orderController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order not found',
      });
    });
  });

  describe('getAdmin', () => {
    it('should return order when found for admin', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.getOrder.mockResolvedValue(mockOrder);

      await orderController.getAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.getOrder).toHaveBeenCalledWith('test-order-id');
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await orderController.getAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });
  });

  describe('list', () => {
    it('should return paginated order list for client', async () => {
      const mockPaginationResult = {
        data: [mockOrder],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      mockRequest = {
        query: { page: '1', limit: '10' },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.listOrders.mockResolvedValue(mockPaginationResult);

      await orderController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.listOrders).toHaveBeenCalledWith(
        mockRequest,
        'test-user-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });

    it('should handle service errors', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.listOrders.mockRejectedValue(
        new Error('Database error')
      );

      await orderController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Database error',
      });
    });
  });

  describe('listAdmin', () => {
    it('should return paginated order list for admin', async () => {
      const mockPaginationResult = {
        data: [mockOrder],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      mockRequest = {
        query: { page: '1', limit: '10' },
      };

      mockOrderService.listOrders.mockResolvedValue(mockPaginationResult);

      await orderController.listAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.listOrders).toHaveBeenCalledWith(mockRequest);
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });
  });

  describe('update', () => {
    it('should update order successfully for client', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
        body: {
          total: 149.99,
          currency: 'EUR',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      const updatedOrder = { ...mockOrder, total: 149.99, currency: 'EUR' };
      mockOrderService.updateOrder.mockResolvedValue(updatedOrder);

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.updateOrder).toHaveBeenCalledWith(
        'test-order-id',
        {
          total: 149.99,
          currency: 'EUR',
        },
        'test-user-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { total: 100 },
        user: { id: 'test-user-id', role: 'client' },
      };

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
        body: {
          total: -10,
          currency: '',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
      });
    });
  });

  describe('updateAdmin', () => {
    it('should update order successfully for admin', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
        body: {
          userId: 'new-user-id',
          number: 'ORD-NEW-123',
          total: 299.99,
          currency: 'GBP',
          status: OrderStatus.PAID,
        },
      };

      const updatedOrder = {
        ...mockOrder,
        userId: 'new-user-id',
        total: 299.99,
      };
      mockOrderService.updateOrderAdmin.mockResolvedValue(updatedOrder);

      await orderController.updateAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.updateOrderAdmin).toHaveBeenCalledWith(
        'test-order-id',
        {
          userId: 'new-user-id',
          number: 'ORD-NEW-123',
          total: 299.99,
          currency: 'GBP',
          status: OrderStatus.PAID,
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { total: 100 },
      };

      await orderController.updateAdmin(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });
  });

  describe('softDelete', () => {
    it('should soft delete order successfully', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.softDeleteOrder.mockResolvedValue({
        message: 'Order deleted successfully',
      });

      await orderController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.softDeleteOrder).toHaveBeenCalledWith(
        'test-order-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order deleted successfully',
      });
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await orderController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });

    it('should return 404 when order not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockOrderService.softDeleteOrder.mockRejectedValue(
        new Error('Order not found')
      );

      await orderController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order not found',
      });
    });
  });

  describe('restore', () => {
    it('should restore order successfully', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.restoreOrder.mockResolvedValue(mockOrder);

      await orderController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockOrderService.restoreOrder).toHaveBeenCalledWith(
        'test-order-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await orderController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order ID is required',
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.restoreOrder.mockRejectedValue(
        new Error('Order is not deleted')
      );

      await orderController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Order is not deleted',
      });
    });
  });
});
