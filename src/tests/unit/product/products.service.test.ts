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
  category: 'Electronics',
  isActive: true,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: null,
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

  describe('createProduct', () => {
    it('should create a product successfully with all fields', async () => {
      const productData: CreateProductInput = {
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        category: 'Electronics',
        isActive: true,
      };

      const result = await productService.createProduct(productData);

      expect(Product.create).toHaveBeenCalledWith({
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 50,
        imageUrl: 'https://example.com/image.jpg',
        category: 'Electronics',
        isActive: true,
      });
      expect(result).toEqual({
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

      const result = await productService.createProduct(productData);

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
        category: 'Electronics',
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });
  });

  describe('getProduct', () => {
    it('should return product when found', async () => {
      const result = await productService.getProduct('test-product-id');

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id');
      expect(result).toEqual({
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
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.getProduct('non-existent-id')
      ).rejects.toThrow('Product not found');
    });
  });

  describe('listProducts', () => {
    it('should return paginated product list', async () => {
      const mockRequest = {
        pagination: {
          page: 1,
          limit: 10,
          offset: 0,
        },
        query: {},
      } as unknown as Request;

      const result = await productService.listProducts(mockRequest);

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
            category: 'Electronics',
            isActive: true,
            createdAt: new Date('2023-01-01'),
            updatedAt: new Date('2023-01-01'),
            deletedAt: null,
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

      await expect(productService.listProducts(mockRequest)).rejects.toThrow(
        'Pagination not available'
      );
    });
  });

  describe('updateProduct', () => {
    it('should update product successfully', async () => {
      const updateData: UpdateProductInput = {
        name: 'Updated Product',
        price: 149.99,
        stock: 25,
      };

      const result = await productService.updateProduct(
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
        category: 'Electronics',
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should update only provided fields', async () => {
      const updateData: UpdateProductInput = {
        name: 'Updated Product',
      };

      await productService.updateProduct('test-product-id', updateData);

      expect(mockProduct.update).toHaveBeenCalledWith({
        name: 'Updated Product',
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.updateProduct('non-existent-id', { name: 'Updated' })
      ).rejects.toThrow('Product not found');
    });
  });

  describe('softDeleteProduct', () => {
    it('should soft delete product successfully', async () => {
      const result = await productService.softDeleteProduct('test-product-id');

      expect(Product.findByPk).toHaveBeenCalledWith('test-product-id');
      expect(mockProduct.destroy).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Product deleted successfully' });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.softDeleteProduct('non-existent-id')
      ).rejects.toThrow('Product not found');
    });
  });

  describe('restoreProduct', () => {
    it('should restore product successfully', async () => {
      const deletedProduct = {
        ...mockProduct,
        deletedAt: new Date('2023-01-01'),
      };
      (Product.findByPk as jest.Mock).mockResolvedValue(deletedProduct);

      const result = await productService.restoreProduct('test-product-id');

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
        category: 'Electronics',
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: new Date('2023-01-01'),
      });
    });

    it('should throw error when product not found', async () => {
      (Product.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        productService.restoreProduct('non-existent-id')
      ).rejects.toThrow('Product not found');
    });

    it('should throw error when product is not deleted', async () => {
      await expect(
        productService.restoreProduct('test-product-id')
      ).rejects.toThrow('Product is not deleted');
    });
  });
});
