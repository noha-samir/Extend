import {
  formatProduct,
  formatProductList,
  FormattedProduct,
  FormattedCategory,
} from '../../../modules/products/products.formatter';
import { Product } from '../../../database/models/Product';
import { Category } from '../../../database/models/Category';

describe('Product Formatter', () => {
  // Mock data factories
  const createMockProduct = (overrides: Partial<Product> = {}): Product =>
    ({
      id: 'test-id-1',
      name: 'Test Product',
      description: 'A test product description',
      price: 29.99,
      stock: 100,
      imageUrl: 'https://example.com/image.jpg',
      categoryId: 'cat-123',
      isActive: true,
      createdAt: new Date('2023-01-01T00:00:00.000Z'),
      updatedAt: new Date('2023-01-01T00:00:00.000Z'),
      deletedAt: undefined,
      category: {} as Category, // Placeholder category
      orderItems: [],
      ...overrides,
    }) as Product;

  const createMockCategory = (overrides: Partial<Category> = {}): Category =>
    ({
      id: 'cat-123',
      name: 'Electronics',
      description: 'Electronic devices and accessories',
      slug: 'electronics',
      icon: 'device-hub',
      isActive: true,
      sortOrder: 1,
      createdAt: new Date('2023-01-01T00:00:00.000Z'),
      updatedAt: new Date('2023-01-01T00:00:00.000Z'),
      deletedAt: null,
      products: [],
      ...overrides,
    }) as Category;

  describe('formatProduct', () => {
    it('should format a product with all fields correctly', () => {
      const mockProduct = createMockProduct();
      const formatted = formatProduct(mockProduct);

      expect(formatted).toEqual({
        id: 'test-id-1',
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        imageUrl: 'https://example.com/image.jpg',
        categoryId: 'cat-123',
        isActive: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
        category: {
          id: undefined,
          name: undefined,
          description: undefined,
          slug: undefined,
          icon: undefined,
          isActive: undefined,
          sortOrder: undefined,
          createdAt: '',
          updatedAt: '',
          deletedAt: null,
        },
      });
    });

    it('should format a product with category association', () => {
      const mockCategory = createMockCategory();
      const mockProduct = createMockProduct({
        category: mockCategory,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.category).toEqual({
        id: 'cat-123',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: 'device-hub',
        isActive: true,
        sortOrder: 1,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should handle product with null category', () => {
      const mockProduct = createMockProduct({
        category: null as any, // Type assertion for testing edge case
        categoryId: null,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.category).toBeNull();
      expect(formatted.categoryId).toBeNull();
    });

    it('should handle product with undefined category', () => {
      const mockProduct = createMockProduct({
        category: undefined as any, // Type assertion for testing edge case
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.category).toBeUndefined();
    });

    it('should handle product with null imageUrl', () => {
      const mockProduct = createMockProduct({
        imageUrl: null,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.imageUrl).toBeNull();
    });

    it('should handle product with deletedAt date', () => {
      const mockProduct = createMockProduct({
        deletedAt: new Date('2023-01-02T00:00:00.000Z'),
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.deletedAt).toBe('2023-01-02T00:00:00.000Z');
    });

    it('should handle product with zero values', () => {
      const mockProduct = createMockProduct({
        price: 0,
        stock: 0,
        isActive: false,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.price).toBe(0);
      expect(formatted.stock).toBe(0);
      expect(formatted.isActive).toBe(false);
    });

    it('should handle product with decimal price', () => {
      const mockProduct = createMockProduct({
        price: 19.99,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.price).toBe(19.99);
    });

    it('should handle product with string price (converts to number)', () => {
      const mockProduct = createMockProduct({
        price: '19.99' as any,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.price).toBe(19.99);
    });

    it('should handle product with very long strings', () => {
      const longName = 'a'.repeat(300);
      const longDescription = 'b'.repeat(1000);

      const mockProduct = createMockProduct({
        name: longName,
        description: longDescription,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.name).toBe(longName);
      expect(formatted.description).toBe(longDescription);
    });

    it('should handle product with empty strings', () => {
      const mockProduct = createMockProduct({
        name: '',
        description: '',
        imageUrl: '',
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.name).toBe('');
      expect(formatted.description).toBe('');
      expect(formatted.imageUrl).toBe('');
    });

    it('should handle product with special characters', () => {
      const mockProduct = createMockProduct({
        name: 'Product & Co. - Special "Quotes"',
        description: 'Description with <script>alert("xss")</script>',
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.name).toBe('Product & Co. - Special "Quotes"');
      expect(formatted.description).toBe(
        'Description with <script>alert("xss")</script>'
      );
    });
  });

  describe('formatProductList', () => {
    it('should format a list of products correctly', () => {
      const mockProducts = [
        createMockProduct({ id: 'prod-1', name: 'Product 1' }),
        createMockProduct({ id: 'prod-2', name: 'Product 2' }),
        createMockProduct({ id: 'prod-3', name: 'Product 3' }),
      ];

      const formatted = formatProductList(mockProducts);

      expect(formatted).toHaveLength(3);
      expect(formatted[0]?.id).toBe('prod-1');
      expect(formatted[0]?.name).toBe('Product 1');
      expect(formatted[1]?.id).toBe('prod-2');
      expect(formatted[1]?.name).toBe('Product 2');
      expect(formatted[2]?.id).toBe('prod-3');
      expect(formatted[2]?.name).toBe('Product 3');
    });

    it('should handle empty array', () => {
      const formatted = formatProductList([]);

      expect(formatted).toEqual([]);
      expect(formatted).toHaveLength(0);
    });

    it('should handle single product in array', () => {
      const mockProduct = createMockProduct({ id: 'single-prod' });
      const formatted = formatProductList([mockProduct]);

      expect(formatted).toHaveLength(1);
      expect(formatted[0]?.id).toBe('single-prod');
    });

    it('should handle large array of products', () => {
      const mockProducts = Array.from({ length: 100 }, (_, index) =>
        createMockProduct({
          id: `prod-${index + 1}`,
          name: `Product ${index + 1}`,
          price: index + 1,
        })
      );

      const formatted = formatProductList(mockProducts);

      expect(formatted).toHaveLength(100);
      expect(formatted[0]?.id).toBe('prod-1');
      expect(formatted[0]?.price).toBe(1);
      expect(formatted[99]?.id).toBe('prod-100');
      expect(formatted[99]?.price).toBe(100);
    });

    it('should handle array with mixed product states', () => {
      const mockProducts = [
        createMockProduct({
          id: 'active',
          isActive: true,
          category: createMockCategory(),
        }),
        createMockProduct({
          id: 'inactive',
          isActive: false,
          category: null as any,
        }),
        createMockProduct({
          id: 'deleted',
          deletedAt: new Date('2023-01-02T00:00:00.000Z'),
        }),
      ];

      const formatted = formatProductList(mockProducts);

      expect(formatted).toHaveLength(3);
      expect(formatted[0]?.isActive).toBe(true);
      expect(formatted[0]?.category).toBeDefined();
      expect(formatted[1]?.isActive).toBe(false);
      expect(formatted[1]?.category).toBeNull();
      expect(formatted[2]?.deletedAt).toBe('2023-01-02T00:00:00.000Z');
    });

    it('should handle invalid input gracefully', () => {
      // @ts-ignore - Testing invalid input
      expect(formatProductList(null)).toEqual([]);
      // @ts-ignore - Testing invalid input
      expect(formatProductList(undefined)).toEqual([]);
      // @ts-ignore - Testing invalid input
      expect(formatProductList('not-an-array')).toEqual([]);
      // @ts-ignore - Testing invalid input
      expect(formatProductList(123)).toEqual([]);
    });
  });

  describe('Edge cases and error handling', () => {
    it('should handle product with invalid date objects', () => {
      const mockProduct = createMockProduct({
        createdAt: new Date('invalid-date') as any,
        updatedAt: new Date('invalid-date') as any,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.createdAt).toBe('');
      expect(formatted.updatedAt).toBe('');
    });

    it('should handle product with null dates', () => {
      const mockProduct = createMockProduct({
        createdAt: null as any,
        updatedAt: null as any,
        deletedAt: undefined as any,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.createdAt).toBe('');
      expect(formatted.updatedAt).toBe('');
      expect(formatted.deletedAt).toBeNull();
    });

    it('should handle product with undefined dates', () => {
      const mockProduct = createMockProduct({
        createdAt: undefined as any,
        updatedAt: undefined as any,
        deletedAt: undefined as any,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.createdAt).toBe('');
      expect(formatted.updatedAt).toBe('');
      expect(formatted.deletedAt).toBeNull();
    });

    it('should handle category with invalid date objects', () => {
      const mockCategory = createMockCategory({
        createdAt: new Date('invalid-date') as any,
        updatedAt: new Date('invalid-date') as any,
      });
      const mockProduct = createMockProduct({
        category: mockCategory,
      });

      const formatted = formatProduct(mockProduct);

      expect(formatted.category?.createdAt).toBe('');
      expect(formatted.category?.updatedAt).toBe('');
    });

    it('should handle product with missing optional fields', () => {
      const mockProduct = {
        id: 'minimal',
        name: 'Minimal Product',
        description: 'Minimal description',
        price: 10,
        stock: 5,
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00.000Z'),
        updatedAt: new Date('2023-01-01T00:00:00.000Z'),
      } as Product;

      const formatted = formatProduct(mockProduct);

      expect(formatted.id).toBe('minimal');
      expect(formatted.name).toBe('Minimal Product');
      expect(formatted.imageUrl).toBeUndefined();
      expect(formatted.categoryId).toBeUndefined();
      expect(formatted.category).toBeUndefined();
      expect(formatted.deletedAt).toBeNull();
    });
  });

  describe('Type safety', () => {
    it('should return correct types for formatted product', () => {
      const mockProduct = createMockProduct();
      const formatted = formatProduct(mockProduct);

      // Verify the return type matches FormattedProduct interface
      expect(typeof formatted.id).toBe('string');
      expect(typeof formatted.name).toBe('string');
      expect(typeof formatted.description).toBe('string');
      expect(typeof formatted.price).toBe('number');
      expect(typeof formatted.stock).toBe('number');
      expect(
        ['string', 'object'].includes(typeof formatted.imageUrl) ||
          formatted.imageUrl === null
      ).toBe(true);
      expect(
        ['string', 'object'].includes(typeof formatted.categoryId) ||
          formatted.categoryId === null
      ).toBe(true);
      expect(typeof formatted.isActive).toBe('boolean');
      expect(typeof formatted.createdAt).toBe('string');
      expect(typeof formatted.updatedAt).toBe('string');
      expect(
        ['string', 'object'].includes(typeof formatted.deletedAt) ||
          formatted.deletedAt === null
      ).toBe(true);
    });

    it('should return correct types for formatted category', () => {
      const mockCategory = createMockCategory();
      const mockProduct = createMockProduct({
        category: mockCategory,
      });

      const formatted = formatProduct(mockProduct);

      if (formatted.category) {
        expect(typeof formatted.category.id).toBe('string');
        expect(typeof formatted.category.name).toBe('string');
        expect(
          ['string', 'object'].includes(
            typeof formatted.category.description
          ) || formatted.category.description === null
        ).toBe(true);
        expect(
          ['string', 'object'].includes(typeof formatted.category.slug) ||
            formatted.category.slug === null
        ).toBe(true);
        expect(
          ['string', 'object'].includes(typeof formatted.category.icon) ||
            formatted.category.icon === null
        ).toBe(true);
        expect(typeof formatted.category.isActive).toBe('boolean');
        expect(typeof formatted.category.sortOrder).toBe('number');
        expect(typeof formatted.category.createdAt).toBe('string');
        expect(typeof formatted.category.updatedAt).toBe('string');
        expect(
          ['string', 'object'].includes(typeof formatted.category.deletedAt) ||
            formatted.category.deletedAt === null
        ).toBe(true);
      }
    });
  });
});
