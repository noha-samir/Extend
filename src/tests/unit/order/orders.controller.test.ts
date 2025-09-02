import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import orderController from '../../../modules/orders/orders.controller';
import orderService from '../../../modules/orders/orders.service';
import { OrderStatus } from '../../../database/models/Order';
import { createNextMock } from '../../helpers/test-helpers';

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
  orderNumber: 'ORD-1234567890-abc123',
  userId: 'test-user-id',
  status: OrderStatus.DRAFT,
  totalAmount: 99.99,
  currency: 'USD',
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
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
  let mockRequest: Partial<Request> & { user?: any };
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
          totalAmount: 99.99,
          currency: 'USD',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.createNewOrder.mockResolvedValue(mockOrder);

      await orderController.create(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.createNewOrder).toHaveBeenCalledWith(
        {
          totalAmount: 99.99,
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
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        body: {
          totalAmount: 99.99,
          currency: 'USD',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.createNewOrder.mockRejectedValue(
        new Error('Database error')
      );

      const next = createNextMock();
      await orderController.create(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('createAdmin', () => {
    it('should create order successfully for admin', async () => {
      mockRequest = {
        body: {
          userId: 'test-user-id',
          orderNumber: 'ORD-ADMIN-123',
          totalAmount: 199.99,
          currency: 'EUR',
          status: OrderStatus.PENDING,
        },
      };

      mockOrderService.createNewOrder.mockResolvedValue(mockOrder);

      await orderController.createAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.createNewOrder).toHaveBeenCalledWith(
        {
          userId: 'test-user-id',
          orderNumber: 'ORD-ADMIN-123',
          totalAmount: 199.99,
          currency: 'EUR',
          status: OrderStatus.PENDING,
        },
        'admin'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        body: {
          userId: 'invalid-uuid',
          totalAmount: -10,
        },
      };

      await orderController.createAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.getOrderById.mockResolvedValue(mockOrder);

      await orderController.get(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.getOrderById).toHaveBeenCalledWith(
        'test-order-id'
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
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.getOrderById.mockRejectedValue(
        new Error('Order not found')
      );

      const next = createNextMock();
      await orderController.get(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('getAdmin', () => {
    it('should return order when found for admin', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.getOrderById.mockResolvedValue(mockOrder);

      await orderController.getAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.getOrderById).toHaveBeenCalledWith(
        'test-order-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await orderController.getAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.getOrdersByUserId.mockResolvedValue(
        mockPaginationResult
      );

      await orderController.list(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.getOrdersByUserId).toHaveBeenCalledWith(
        'test-user-id',
        mockRequest
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });

    it('should handle service errors', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
        user: { id: 'test-user-id', role: 'client' },
      };

      mockOrderService.getOrdersByUserId.mockRejectedValue(
        new Error('Database error')
      );

      const next = createNextMock();
      await orderController.list(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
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

      mockOrderService.getAllOrdersWithPagination.mockResolvedValue(
        mockPaginationResult
      );

      await orderController.listAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.getAllOrdersWithPagination).toHaveBeenCalledWith(
        mockRequest
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });
  });

  describe('update', () => {
    it('should update order successfully for client', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
        body: {
          totalAmount: 149.99,
          currency: 'EUR',
        },
        user: { id: 'test-user-id', role: 'client' },
      };

      const updatedOrder = {
        ...mockOrder,
        totalAmount: 149.99,
        currency: 'EUR',
      };
      mockOrderService.updateOrderById.mockResolvedValue(updatedOrder);

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.updateOrderById).toHaveBeenCalledWith(
        'test-order-id',
        {
          totalAmount: 149.99,
          currency: 'EUR',
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { totalAmount: 100 },
        user: { id: 'test-user-id', role: 'client' },
      };

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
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

      const next = createNextMock();
      mockOrderService.updateOrderById.mockRejectedValue(
        new Error('Validation error')
      );

      await orderController.update(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('updateAdmin', () => {
    it('should update order successfully for admin', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },

        body: {
          userId: 'new-user-id',
          orderNumber: 'ORD-NEW-123',
          totalAmount: 299.99,
          currency: 'GBP',
          status: OrderStatus.CONFIRMED,
        },
      };

      const updatedOrder = {
        ...mockOrder,
        userId: 'new-user-id',
        totalAmount: 299.99,
      };
      mockOrderService.updateOrderById.mockResolvedValue(updatedOrder);

      await orderController.updateAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.updateOrderById).toHaveBeenCalledWith(
        'test-order-id',
        {
          userId: 'new-user-id',
          orderNumber: 'ORD-NEW-123',
          totalAmount: 299.99,
          currency: 'GBP',
          status: OrderStatus.CONFIRMED,
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedOrder);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { totalAmount: 100 },
      };

      await orderController.updateAdmin(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.softDeleteOrderById.mockResolvedValue({
        message: 'Order deleted successfully',
      });

      await orderController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.softDeleteOrderById).toHaveBeenCalledWith(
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
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.softDeleteOrderById.mockRejectedValue(
        new Error('Order not found')
      );

      const next = createNextMock();
      await orderController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('restore', () => {
    it('should restore order successfully', async () => {
      mockRequest = {
        params: { id: 'test-order-id' },
      };

      mockOrderService.restoreDeletedOrderById.mockResolvedValue(mockOrder);

      await orderController.restore(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockOrderService.restoreDeletedOrderById).toHaveBeenCalledWith(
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
        mockResponse as Response,
        createNextMock()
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

      mockOrderService.restoreDeletedOrderById.mockRejectedValue(
        new Error('Order is not deleted')
      );

      const next = createNextMock();
      await orderController.restore(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });
});
