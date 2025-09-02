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

import { Request } from 'express';
import productService from '../../../modules/products/products.service';
import Product from '../../../database/models/Product';
import {
  CreateProductInput,
  UpdateProductInput,
} from '../../../modules/products/products.validator';

const mockProduct = {
  id: 'test-product-id',
  name: 'Test Product',
  description: 'Test description',
  price: 99.99,
  stock: 50,
  imageUrl: 'https://example.com/image.jpg',
  categoryId: '123e4567-e89b-12d3-a456-426614174000',
  isActive: true,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: new Date('2023-01-01'),
  update: jest.fn(),
  destroy: jest.fn(),
  restore: jest.fn(),
};

describe('ProductService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Product.create as jest.Mock).mockResolvedValue(mockProduct);
    (Product.findByPk as jest.Mock).mockResolvedValue(mockProduct);
    (Product.findAndCountAll as jest.Mock).mockResolvedValue({
      count: 1,
      rows: [mockProduct],
    });
  });

  describe('createNewProduct', () => {
    it('should create a product successfully with all fields', async () => {
      const productData: CreateProductInput = {
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
      };

      const result = await productService.createNewProduct(productData);

      expect(Product.create).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
      });
      expect(result).toEqual({
        id: 'test-product-id',
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: '2023-01-01T00:00:00.000Z',
      });
    });

    it('should create a product without optional fields', async () => {
      const productData: CreateProductInput = {
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        isActive: true,
      };

      const result = await productService.createNewProduct(productData);

      expect(Product.create).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        isActive: true,
      });
      expect(result).toEqual({
        id: 'test-product-id',
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: '2023-01-01T00:00:00.000Z',
      });
    });
  });

  describe('getProductById', () => {
    it('should return product when found', async () => {
      const result = await productService.getProductById('test-product-id');

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id');
      expect(result).toEqual({
        id: 'test-product-id',
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: '2023-01-01T00:00:00.000Z',
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.getProductById('non-existent-id')
      ).rejects.toThrow('Product not found');
    });
  });

  describe('getAllProductsWithPagination', () => {
    it('should return paginated product list', async () => {
      const mockRequest = {
        enhancedPagination: {
          page: 1,
          limit: 10,
          offset: 0,
        },
        query: {},
      } as unknown as Request;

      const result =
        await productService.getAllProductsWithPagination(mockRequest);

      expect(Product.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        order: [],
        limit: 10,
        offset: 0,
      });
      expect(result).toEqual({
        data: [
          {
            id: 'test-product-id',
            name: 'Test Product',
            description: 'Test description',
            price: 99.99,
            stock: 50,
            imageUrl: 'https://example.com/image.jpg',
            categoryId: '123e4567-e89b-12d3-a456-426614174000',
            isActive: true,
            createdAt: '2023-01-01T00:00:00.000Z',
            updatedAt: '2023-01-01T00:00:00.000Z',
            deletedAt: '2023-01-01T00:00:00.000Z',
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

    it('should throw error when pagination not available', async () => {
      const mockRequest = {} as unknown as Request;

      await expect(
        productService.getAllProductsWithPagination(mockRequest)
      ).rejects.toThrow('Enhanced pagination not available');
    });
  });

  describe('updateProductById', () => {
    it('should update product successfully', async () => {
      const updateData: UpdateProductInput = {
        name: 'Updated Product',
        price: 149.99,
        stock: 25,
      };

      const result = await productService.updateProductById(
        'test-product-id',
        updateData
      );

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockProduct.update).toHaveBeenCalledWith({
        name: 'Updated Product',
        price: 149.99,
        stock: 25,
      });
      expect(result).toEqual({
        id: 'test-product-id',
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: '2023-01-01T00:00:00.000Z',
      });
    });

    it('should update only provided fields', async () => {
      const updateData: UpdateProductInput = {
        name: 'Updated Product',
      };

      await productService.updateProductById('test-product-id', updateData);

      expect(mockProduct.update).toHaveBeenCalledWith({
        name: 'Updated Product',
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.updateProductById('non-existent-id', { name: 'Updated' })
      ).rejects.toThrow('Product not found');
    });
  });

  describe('softDeleteProductById', () => {
    it('should soft delete product successfully', async () => {
      const result =
        await productService.softDeleteProductById('test-product-id');

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockProduct.destroy).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Product deleted successfully' });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.softDeleteProductById('non-existent-id')
      ).rejects.toThrow('Product not found');
    });
  });

  describe('restoreDeletedProductById', () => {
    it('should restore product successfully', async () => {
      const deletedProduct = {
        ...mockProduct,
        deletedAt: new Date('2023-01-01'),
      };
      (Product.findByPk as jest.Mock).mockResolvedValue(deletedProduct);

      // Mock the restore method to update deletedAt
      mockProduct.restore.mockImplementation(async () => {
        (deletedProduct as any).deletedAt = null;
      });

      const result =
        await productService.restoreDeletedProductById('test-product-id');

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id', {
        paranoid: false,
      });
      expect(mockProduct.restore).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'test-product-id',
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.restoreDeletedProductById('non-existent-id')
      ).rejects.toThrow('Product not found');
    });

    it('should throw error when product is not deleted', async () => {
      const nonDeletedProduct = {
        ...mockProduct,
        deletedAt: null,
      };
      (Product.findByPk as jest.Mock).mockResolvedValue(nonDeletedProduct);

      await expect(
        productService.restoreDeletedProductById('test-product-id')
      ).rejects.toThrow('Product is not deleted');
    });
  });
});
