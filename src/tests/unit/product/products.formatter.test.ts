import {
  formatProduct,
  formatProductList,
} from '../../../modules/products/products.formatter';
import { Product } from '../../../database/models/Product';

describe('Product Formatter', () => {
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
  } as Product;

  describe('formatProduct', () => {
    it('should format single product correctly', () => {
      const formatted = formatProduct(mockProduct);

      expect(formatted).toEqual({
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

    it('should handle null deletedAt', () => {
      const productWithNullDeletedAt = {
        ...mockProduct,
        deletedAt: null,
      };

      const formatted = formatProduct(productWithNullDeletedAt as any);

      expect(formatted.deletedAt).toBe(null);
    });

    it('should handle undefined deletedAt', () => {
      const productWithUndefinedDeletedAt = {
        ...mockProduct,
        deletedAt: undefined,
      };

      const formatted = formatProduct(productWithUndefinedDeletedAt as any);

      expect(formatted.deletedAt).toBe(null);
    });

    it('should handle null imageUrl and category', () => {
      const productWithNullFields = {
        ...mockProduct,
        imageUrl: null,
        category: null,
      };

      const formatted = formatProduct(productWithNullFields as any);

      expect(formatted.imageUrl).toBe(null);
      expect(formatted.category).toBe(null);
    });
  });

  describe('formatProductList', () => {
    it('should format product list correctly', () => {
      const products = [
        mockProduct,
        { ...mockProduct, id: 'test-product-id-2', name: 'Test Product 2' },
      ];

      const formatted = formatProductList(products as any);

      expect(formatted).toHaveLength(2);
      expect(formatted[0]).toHaveProperty('id', 'test-product-id');
      expect(formatted[0]).toHaveProperty('name', 'Test Product');
      expect(formatted[1]).toHaveProperty('id', 'test-product-id-2');
      expect(formatted[1]).toHaveProperty('name', 'Test Product 2');
    });

    it('should return empty array for empty input', () => {
      const formatted = formatProductList([]);

      expect(formatted).toEqual([]);
    });

    it('should handle single product in list', () => {
      const formatted = formatProductList([mockProduct]);

      expect(formatted).toHaveLength(1);
      expect(formatted[0]).toEqual({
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

    it('should handle products with different field values', () => {
      const products = [
        mockProduct,
        {
          ...mockProduct,
          id: 'test-product-id-2',
          name: 'Different Product',
          price: 199.99,
          stock: 0,
          isActive: false,
        },
      ];

      const formatted = formatProductList(products as any);

      expect(formatted[0]?.name).toBe('Test Product');
      expect(formatted[0]?.price).toBe(99.99);
      expect(formatted[0]?.isActive).toBe(true);
      expect(formatted[1]?.name).toBe('Different Product');
      expect(formatted[1]?.price).toBe(199.99);
      expect(formatted[1]?.isActive).toBe(false);
    });
  });
});
