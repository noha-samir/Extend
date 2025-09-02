import Joi from 'joi';
import {
  createProductSchema,
  updateProductSchema,
} from '../../../modules/products/products.validator';

describe('Product Validator', () => {
  describe('createProductSchema', () => {
    it('should validate valid product data', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        imageUrl: 'https://example.com/image.jpg',
        isActive: true,
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validProductData);
    });

    it('should validate product data with minimum required fields', () => {
      const minimalProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(minimalProductData);

      expect(error).toBeUndefined();
      expect(value).toEqual({
        ...minimalProductData,
        imageUrl: undefined,
        isActive: true,
      });
    });

    it('should reject product without name', () => {
      const invalidProductData = {
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain('"name" is required');
    });

    it('should reject product with empty name', () => {
      const invalidProductData = {
        name: '',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" is not allowed to be empty'
      );
    });

    it('should reject product without price', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"price" is required'
      );
    });

    it('should reject product with negative price', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: -10,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"price" must be a positive number'
      );
    });

    it('should reject product with zero price', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 0,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"price" must be a positive number'
      );
    });

    it('should accept product without stock (uses default)', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.stock).toBe(0); // Default value
    });

    it('should reject product with negative stock', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: -5,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"stock" must be greater than or equal to 0'
      );
    });

    it('should accept product without category (optional field)', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.category).toBeUndefined();
    });

    it('should reject product with invalid categoryId format', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: 'invalid-uuid',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"categoryId" must be a valid GUID'
      );
    });

    it('should validate product with valid name length', () => {
      const validProductData = {
        name: 'A'.repeat(255), // Exactly 255 characters
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('A'.repeat(255));
    });

    it('should reject product with name too long', () => {
      const invalidProductData = {
        name: 'A'.repeat(256), // 256 characters
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" length must be less than or equal to 255 characters long'
      );
    });

    it('should validate product with valid description length', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A'.repeat(1000), // 1000 characters
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('A'.repeat(1000));
    });

    it('should reject product with description too long', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A'.repeat(1001), // 1001 characters
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"description" length must be less than or equal to 1000 characters long'
      );
    });

    it('should validate product with valid imageUrl', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        imageUrl: 'https://example.com/image.jpg',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.imageUrl).toBe('https://example.com/image.jpg');
    });

    it('should reject product with invalid imageUrl', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        imageUrl: 'not-a-valid-url',
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"imageUrl" must be a valid uri'
      );
    });

    it('should validate product with boolean isActive', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: false,
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(false);
    });

    it('should reject product with invalid isActive type', () => {
      const invalidProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        isActive: 'true', // String instead of boolean
      };

      const { error } = createProductSchema.validate(invalidProductData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });

    it('should set default values for optional fields', () => {
      const productData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(productData);

      expect(error).toBeUndefined();
      expect(value.imageUrl).toBeUndefined();
      expect(value.isActive).toBe(true);
    });

    it('should validate product with special characters in name', () => {
      const validProductData = {
        name: 'Product & Gadgets 123!',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Product & Gadgets 123!');
    });

    it('should validate product with numbers in name', () => {
      const validProductData = {
        name: 'Product 123',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Product 123');
    });

    it('should validate product with decimal price', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.price).toBe(29.99);
    });

    it('should validate product with integer stock', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product description',
        price: 29.99,
        stock: 100,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const { error, value } = createProductSchema.validate(validProductData);

      expect(error).toBeUndefined();
      expect(value.stock).toBe(100);
    });
  });

  describe('updateProductSchema', () => {
    it('should validate valid update data', () => {
      const validUpdateData = {
        name: 'Updated Product Name',
        description: 'Updated description',
        price: 39.99,
        stock: 150,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        imageUrl: 'https://example.com/updated-image.jpg',
        isActive: false,
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should validate update with single field', () => {
      const validUpdateData = {
        name: 'Updated Product',
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should reject update with empty name', () => {
      const invalidUpdateData = {
        name: '',
        description: 'Updated description',
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" is not allowed to be empty'
      );
    });

    it('should reject update with name too long', () => {
      const invalidUpdateData = {
        name: 'A'.repeat(256), // 256 characters
        description: 'Updated description',
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" length must be less than or equal to 255 characters long'
      );
    });

    it('should reject update with negative price', () => {
      const invalidUpdateData = {
        name: 'Updated Product',
        price: -10,
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"price" must be a positive number'
      );
    });

    it('should reject update with negative stock', () => {
      const invalidUpdateData = {
        name: 'Updated Product',
        stock: -5,
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"stock" must be greater than or equal to 0'
      );
    });

    it('should reject update with description too long', () => {
      const invalidUpdateData = {
        name: 'Updated Product',
        description: 'A'.repeat(1001), // 1001 characters
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"description" length must be less than or equal to 1000 characters long'
      );
    });

    it('should reject update with invalid imageUrl', () => {
      const invalidUpdateData = {
        name: 'Updated Product',
        imageUrl: 'not-a-valid-url',
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"imageUrl" must be a valid uri'
      );
    });

    it('should reject update with invalid isActive type', () => {
      const invalidUpdateData = {
        name: 'Updated Product',
        isActive: 'false', // String instead of boolean
      };

      const { error } = updateProductSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });

    it('should accept update with valid name length', () => {
      const validUpdateData = {
        name: 'Updated Electronics',
        description: 'Updated electronic devices description',
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Electronics');
    });

    it('should accept update with valid description length', () => {
      const validUpdateData = {
        name: 'Updated Product',
        description: 'A'.repeat(1000), // Exactly 1000 characters
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('A'.repeat(1000));
    });

    it('should validate partial updates', () => {
      const partialUpdateData = {
        description: 'Updated description only',
      };

      const { error, value } = updateProductSchema.validate(partialUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(partialUpdateData);
    });

    it('should validate all fields together', () => {
      const completeUpdateData = {
        name: 'Completely Updated Product',
        description: 'New description for updated product',
        price: 49.99,
        stock: 200,
        categoryId: '123e4567-e89b-12d3-a456-426614174000',
        imageUrl: 'https://example.com/new-image.jpg',
        isActive: false,
      };

      const { error, value } = updateProductSchema.validate(completeUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(completeUpdateData);
    });

    it('should handle undefined values gracefully', () => {
      const updateData = {
        name: 'Test Product',
        description: undefined,
        price: undefined,
        stock: undefined,
        categoryId: undefined,
        imageUrl: undefined,
        isActive: undefined,
      };

      const { error, value } = updateProductSchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Test Product');
      expect(value.description).toBeUndefined();
      expect(value.price).toBeUndefined();
      expect(value.stock).toBeUndefined();
      expect(value.categoryId).toBeUndefined();
      expect(value.imageUrl).toBeUndefined();
      expect(value.isActive).toBeUndefined();
    });

    it('should validate boolean isActive field in updates', () => {
      const updateData = {
        name: 'Test Product',
        isActive: true,
      };

      const { error, value } = updateProductSchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(true);
    });

    it('should validate update with special characters in name', () => {
      const validUpdateData = {
        name: 'Updated Product & Gadgets 456!',
        description: 'Updated electronic devices and gadgets',
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Product & Gadgets 456!');
    });

    it('should validate update with numbers in name', () => {
      const validUpdateData = {
        name: 'Updated Product 789',
        description: 'Updated product with numbers',
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Product 789');
    });

    it('should validate update with decimal price', () => {
      const validUpdateData = {
        name: 'Updated Product',
        price: 39.99,
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.price).toBe(39.99);
    });

    it('should validate update with integer stock', () => {
      const validUpdateData = {
        name: 'Updated Product',
        stock: 150,
      };

      const { error, value } = updateProductSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.stock).toBe(150);
    });
  });
});
