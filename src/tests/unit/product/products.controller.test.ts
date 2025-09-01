import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import productController from '../../../modules/products/products.controller';
import productService from '../../../modules/products/products.service';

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

// Mock the ProductService
jest.mock('../../../modules/products/products.service');

const mockProductService = productService as jest.Mocked<typeof productService>;

const mockProduct = {
  id: 'test-product-id',
  name: 'Test Product',
  description: 'Test description',
  price: 99.99,
  stock: 50,
  imageUrl: 'https://example.com/image.jpg',
  category: 'Electronics',
  isActive: true,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: null,
};

jest.mock('../../../modules/products/products.validator', () => ({
  createProductSchema: {
    validate: jest.fn(data => {
      if (data.name === '' || data.price <= 0 || data.stock < 0) {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
  updateProductSchema: {
    validate: jest.fn(data => {
      if (data.name === '' || data.price <= 0 || data.stock < 0) {
        return { error: { details: [{ message: 'Validation error' }] } };
      }
      return { value: data };
    }),
  },
}));

describe('ProductController', () => {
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
    it('should create product successfully', async () => {
      mockRequest = {
        body: {
          name: 'Test Product',
          description: 'Test description',
          price: 99.99,
          stock: 50,
          imageUrl: 'https://example.com/image.jpg',
          category: 'Electronics',
          isActive: true,
        },
      };

      mockProductService.createProduct.mockResolvedValue(mockProduct);

      await productController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.createProduct).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        category: 'Electronics',
        isActive: true,
      });
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith(mockProduct);
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        body: {
          name: '',
          description: '',
          price: -10,
          stock: -5,
        },
      };

      await productController.create(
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
          name: 'Test Product',
          description: 'Test description',
          price: 99.99,
          stock: 50,
          isActive: true,
        },
      };

      mockProductService.createProduct.mockRejectedValue(
        new Error('Database error')
      );

      await productController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Database error',
      });
    });
  });

  describe('get', () => {
    it('should return product when found', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      mockProductService.getProduct.mockResolvedValue(mockProduct);

      await productController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.getProduct).toHaveBeenCalledWith(
        'test-product-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await productController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product ID is required',
      });
    });

    it('should return 404 when product not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockProductService.getProduct.mockRejectedValue(
        new Error('Product not found')
      );

      await productController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product not found',
      });
    });
  });

  describe('list', () => {
    it('should return paginated product list', async () => {
      const mockPaginationResult = {
        data: [mockProduct],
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

      mockProductService.listProducts.mockResolvedValue(mockPaginationResult);

      await productController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.listProducts).toHaveBeenCalledWith(mockRequest);
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });

    it('should handle service errors', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
      };

      mockProductService.listProducts.mockRejectedValue(
        new Error('Database error')
      );

      await productController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Database error',
      });
    });
  });

  describe('update', () => {
    it('should update product successfully', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
        body: {
          name: 'Updated Product',
          price: 149.99,
          stock: 25,
        },
      };

      const updatedProduct = {
        ...mockProduct,
        name: 'Updated Product',
        price: 149.99,
        stock: 25,
      };
      mockProductService.updateProduct.mockResolvedValue(updatedProduct);

      await productController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.updateProduct).toHaveBeenCalledWith(
        'test-product-id',
        {
          name: 'Updated Product',
          price: 149.99,
          stock: 25,
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedProduct);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { name: 'Updated Product' },
      };

      await productController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product ID is required',
      });
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
        body: {
          name: '',
          price: -10,
        },
      };

      await productController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
      });
    });
  });

  describe('softDelete', () => {
    it('should soft delete product successfully', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      mockProductService.softDeleteProduct.mockResolvedValue({
        message: 'Product deleted successfully',
      });

      await productController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.softDeleteProduct).toHaveBeenCalledWith(
        'test-product-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product deleted successfully',
      });
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await productController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product ID is required',
      });
    });

    it('should return 404 when product not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockProductService.softDeleteProduct.mockRejectedValue(
        new Error('Product not found')
      );

      await productController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product not found',
      });
    });
  });

  describe('restore', () => {
    it('should restore product successfully', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      mockProductService.restoreProduct.mockResolvedValue(mockProduct);

      await productController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.restoreProduct).toHaveBeenCalledWith(
        'test-product-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await productController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product ID is required',
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      mockProductService.restoreProduct.mockRejectedValue(
        new Error('Product is not deleted')
      );

      await productController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Product is not deleted',
      });
    });
  });
});
