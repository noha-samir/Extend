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

// Mock Category object
const mockCategory = {
  id: 'category-id',
  name: 'Electronics',
  description: 'Electronic devices and accessories',
  slug: 'electronics',
  icon: 'device',
  isActive: true,
  sortOrder: 0,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: undefined,
  products: [],
  $add: jest.fn(),
  $set: jest.fn(),
  $get: jest.fn(),
  $create: jest.fn(),
  $has: jest.fn(),
  $count: jest.fn(),
  $remove: jest.fn(),
  $addMultiple: jest.fn(),
  $setMultiple: jest.fn(),
  $getMultiple: jest.fn(),
  $createMultiple: jest.fn(),
  $hasMultiple: jest.fn(),
  $countMultiple: jest.fn(),
  $removeMultiple: jest.fn(),
  $addAll: jest.fn(),
  $setAll: jest.fn(),
  $getAll: jest.fn(),
  $createAll: jest.fn(),
  $hasAll: jest.fn(),
  $countAll: jest.fn(),
  $removeAll: jest.fn(),
  $addAny: jest.fn(),
  $setAny: jest.fn(),
  $getAny: jest.fn(),
  $createAny: jest.fn(),
  $hasAny: jest.fn(),
  $countAny: jest.fn(),
  $removeAny: jest.fn(),
  $addNone: jest.fn(),
  $setNone: jest.fn(),
  $getNone: jest.fn(),
  $createNone: jest.fn(),
  $hasNone: jest.fn(),
  $countNone: jest.fn(),
  $removeNone: jest.fn(),
} as any;

const mockProduct = {
  id: 'test-product-id',
  name: 'Test Product',
  description: 'Test description',
  price: 99.99,
  stock: 50,
  imageUrl: 'https://example.com/image.jpg',
  categoryId: 'category-id',
  category: mockCategory,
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
          category: 'category-id',
          isActive: true,
        },
      };

      const formattedProduct = {
        ...mockProduct,
        createdAt: mockProduct.createdAt.toISOString(),
        updatedAt: mockProduct.updatedAt.toISOString(),
        deletedAt: null,
        category: {
          ...mockProduct.category,
          createdAt: mockProduct.category.createdAt.toISOString(),
          updatedAt: mockProduct.category.updatedAt.toISOString(),
          deletedAt: mockProduct.category.deletedAt?.toISOString() ?? null,
        },
      };
      mockProductService.createNewProduct.mockResolvedValue(formattedProduct);

      await productController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.createNewProduct).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        category: 'category-id',
        isActive: true,
      });
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: expect.any(String),
        data: {
          ...mockProduct,
          createdAt: mockProduct.createdAt.toISOString(),
          updatedAt: mockProduct.updatedAt.toISOString(),
          deletedAt: null,
          category: {
            ...mockProduct.category,
            createdAt: mockProduct.category.createdAt.toISOString(),
            updatedAt: mockProduct.category.updatedAt.toISOString(),
            deletedAt: mockProduct.category.deletedAt?.toISOString() ?? null,
          },
        },
      });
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
        success: false,
        message: expect.any(String),
        error: expect.any(String),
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

      mockProductService.createNewProduct.mockRejectedValue(
        new Error('Database error')
      );

      await productController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expect.any(String),
        error: 'Database error',
      });
    });
  });

  describe('get', () => {
    it('should return product when found', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      const formattedProduct = {
        ...mockProduct,
        createdAt: mockProduct.createdAt.toISOString(),
        updatedAt: mockProduct.updatedAt.toISOString(),
        deletedAt: null,
        category: {
          ...mockProduct.category,
          createdAt: mockProduct.category.createdAt.toISOString(),
          updatedAt: mockProduct.category.updatedAt.toISOString(),
          deletedAt: mockProduct.category.deletedAt?.toISOString() ?? null,
        },
      };
      mockProductService.getProductById.mockResolvedValue(formattedProduct);

      await productController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.getProductById).toHaveBeenCalledWith(
        'test-product-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: expect.any(String),
        data: formattedProduct,
      });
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
        success: false,
        message: expect.any(String),
        error: 'Product ID is required',
      });
    });

    it('should return 404 when product not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockProductService.getProductById.mockRejectedValue(
        new Error('Product not found')
      );

      await productController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expect.any(String),
        error: 'Product not found',
      });
    });
  });

  describe('list', () => {
    it('should return paginated product list', async () => {
      const mockPaginationResult = {
        data: [
          {
            ...mockProduct,
            createdAt: mockProduct.createdAt.toISOString(),
            updatedAt: mockProduct.updatedAt.toISOString(),
            deletedAt: null,
            category: {
              ...mockProduct.category,
              createdAt: mockProduct.category.createdAt.toISOString(),
              updatedAt: mockProduct.category.updatedAt.toISOString(),
              deletedAt: mockProduct.category.deletedAt?.toISOString() ?? null,
            },
          },
        ],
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

      mockProductService.getAllProductsWithPagination.mockResolvedValue(
        mockPaginationResult
      );

      await productController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(
        mockProductService.getAllProductsWithPagination
      ).toHaveBeenCalledWith(mockRequest);
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: expect.any(String),
        data: mockPaginationResult.data,
        pagination: mockPaginationResult.pagination,
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
      };

      mockProductService.getAllProductsWithPagination.mockRejectedValue(
        new Error('Database error')
      );

      await productController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expect.any(String),
        error: 'Database error',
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
        createdAt: mockProduct.createdAt.toISOString(),
        updatedAt: mockProduct.updatedAt.toISOString(),
        deletedAt: null,
        category: {
          ...mockProduct.category,
          createdAt: mockProduct.category.createdAt.toISOString(),
          updatedAt: mockProduct.category.updatedAt.toISOString(),
          deletedAt: mockProduct.category.deletedAt?.toISOString() ?? null,
        },
      };
      mockProductService.updateProductById.mockResolvedValue(updatedProduct);

      await productController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.updateProductById).toHaveBeenCalledWith(
        'test-product-id',
        {
          name: 'Updated Product',
          price: 149.99,
          stock: 25,
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: expect.any(String),
        data: updatedProduct,
      });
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
        success: false,
        message: expect.any(String),
        error: 'Product ID is required',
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
        success: false,
        message: expect.any(String),
        error: expect.any(String),
      });
    });
  });

  describe('delete', () => {
    it('should delete product successfully', async () => {
      mockRequest = {
        params: { id: 'test-product-id' },
      };

      mockProductService.softDeleteProductById.mockResolvedValue({
        message: 'Product deleted successfully',
      });

      await productController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockProductService.softDeleteProductById).toHaveBeenCalledWith(
        'test-product-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        success: true,
        message: expect.any(String),
      });
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await productController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expect.any(String),
        error: 'Product ID is required',
      });
    });

    it('should return 404 when product not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockProductService.softDeleteProductById.mockRejectedValue(
        new Error('Product not found')
      );

      await productController.delete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expect.any(String),
        error: 'Product not found',
      });
    });
  });
});
