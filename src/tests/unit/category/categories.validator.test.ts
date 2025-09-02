import Joi from 'joi';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../../../modules/categories/categories.validator';

describe('Category Validator', () => {
  describe('createCategorySchema', () => {
    it('should validate valid category data', () => {
      const validCategoryData = {
        name: 'Test Category',
        description: 'A test category description',
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value).toEqual({
        ...validCategoryData,
        sortOrder: 0,
      });
    });

    it('should validate category data with minimum required fields', () => {
      const minimalCategoryData = {
        name: 'Test Category',
      };

      const { error, value } =
        createCategorySchema.validate(minimalCategoryData);

      expect(error).toBeUndefined();
      expect(value).toEqual({
        ...minimalCategoryData,
        description: undefined,
        isActive: true,
        sortOrder: 0,
      });
    });

    it('should reject category without name', () => {
      const invalidCategoryData = {
        description: 'A test category description',
        isActive: true,
      };

      const { error } = createCategorySchema.validate(invalidCategoryData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain('"name" is required');
    });

    it('should reject category with empty name', () => {
      const invalidCategoryData = {
        name: '',
        description: 'A test category description',
        isActive: true,
      };

      const { error } = createCategorySchema.validate(invalidCategoryData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" is not allowed to be empty'
      );
    });

    it('should accept category with short name (minimum 1 character)', () => {
      const validCategoryData = {
        name: 'a',
        description: 'A test category description',
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('a');
    });

    it('should reject category with name too long', () => {
      const invalidCategoryData = {
        name: 'a'.repeat(101), // 101 characters
        description: 'A test category description',
        isActive: true,
      };

      const { error } = createCategorySchema.validate(invalidCategoryData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" length must be less than or equal to 100 characters long'
      );
    });

    it('should accept category with long description (no maximum length)', () => {
      const validCategoryData = {
        name: 'Test Category',
        description: 'a'.repeat(1000), // 1000 characters
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('a'.repeat(1000));
    });

    it('should accept category with valid name length', () => {
      const validCategoryData = {
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Electronics');
    });

    it('should accept category with valid description length', () => {
      const validCategoryData = {
        name: 'Test Category',
        description: 'A'.repeat(500), // Exactly 500 characters
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('A'.repeat(500));
    });

    it('should set default values for optional fields', () => {
      const categoryData = {
        name: 'Test Category',
      };

      const { error, value } = createCategorySchema.validate(categoryData);

      expect(error).toBeUndefined();
      expect(value.description).toBeUndefined();
      expect(value.isActive).toBe(true);
      expect(value.sortOrder).toBe(0);
    });

    it('should validate boolean isActive field', () => {
      const categoryData = {
        name: 'Test Category',
        isActive: false,
      };

      const { error, value } = createCategorySchema.validate(categoryData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(false);
    });

    it('should reject category with invalid isActive type', () => {
      const invalidCategoryData = {
        name: 'Test Category',
        isActive: 'true', // String instead of boolean
      };

      const { error } = createCategorySchema.validate(invalidCategoryData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });

    it('should validate category with special characters in name', () => {
      const validCategoryData = {
        name: 'Electronics & Gadgets',
        description: 'Electronic devices and gadgets',
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Electronics & Gadgets');
    });

    it('should validate category with numbers in name', () => {
      const validCategoryData = {
        name: 'Category 123',
        description: 'Category with numbers',
        isActive: true,
      };

      const { error, value } = createCategorySchema.validate(validCategoryData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Category 123');
    });
  });

  describe('updateCategorySchema', () => {
    it('should validate valid update data', () => {
      const validUpdateData = {
        name: 'Updated Category Name',
        description: 'Updated description',
        isActive: false,
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should validate update with single field', () => {
      const validUpdateData = {
        name: 'Updated Category',
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should reject update with empty name', () => {
      const invalidUpdateData = {
        name: '',
        description: 'Updated description',
      };

      const { error } = updateCategorySchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" is not allowed to be empty'
      );
    });

    it('should accept update with short name (minimum 1 character)', () => {
      const validUpdateData = {
        name: 'a',
        description: 'Updated description',
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('a');
    });

    it('should reject update with name too long', () => {
      const invalidUpdateData = {
        name: 'a'.repeat(101), // 101 characters
        description: 'Updated description',
      };

      const { error } = updateCategorySchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"name" length must be less than or equal to 100 characters long'
      );
    });

    it('should accept update with long description (no maximum length)', () => {
      const validUpdateData = {
        name: 'Updated Category',
        description: 'a'.repeat(1000), // 1000 characters
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('a'.repeat(1000));
    });

    it('should accept update with valid name length', () => {
      const validUpdateData = {
        name: 'Updated Electronics',
        description: 'Updated electronic devices description',
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Electronics');
    });

    it('should accept update with valid description length', () => {
      const validUpdateData = {
        name: 'Updated Category',
        description: 'A'.repeat(500), // Exactly 500 characters
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.description).toBe('A'.repeat(500));
    });

    it('should validate partial updates', () => {
      const partialUpdateData = {
        description: 'Updated description only',
      };

      const { error, value } = updateCategorySchema.validate(partialUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(partialUpdateData);
    });

    it('should validate all fields together', () => {
      const completeUpdateData = {
        name: 'Completely Updated Category',
        description: 'New description for updated category',
        isActive: false,
      };

      const { error, value } =
        updateCategorySchema.validate(completeUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(completeUpdateData);
    });

    it('should handle undefined values gracefully', () => {
      const updateData = {
        name: 'Test Category',
        description: undefined,
        isActive: undefined,
      };

      const { error, value } = updateCategorySchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Test Category');
      expect(value.description).toBeUndefined();
      expect(value.isActive).toBeUndefined();
    });

    it('should validate boolean isActive field in updates', () => {
      const updateData = {
        name: 'Test Category',
        isActive: true,
      };

      const { error, value } = updateCategorySchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(true);
    });

    it('should reject update with invalid isActive type', () => {
      const invalidUpdateData = {
        name: 'Test Category',
        isActive: 'false', // String instead of boolean
      };

      const { error } = updateCategorySchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });

    it('should validate update with special characters in name', () => {
      const validUpdateData = {
        name: 'Updated Electronics & Gadgets',
        description: 'Updated electronic devices and gadgets',
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Electronics & Gadgets');
    });

    it('should validate update with numbers in name', () => {
      const validUpdateData = {
        name: 'Updated Category 456',
        description: 'Updated category with numbers',
      };

      const { error, value } = updateCategorySchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value.name).toBe('Updated Category 456');
    });
  });
});
