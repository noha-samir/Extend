import {
  formatCategoryForResponse,
  formatCategoriesListForResponse,
} from '../../../modules/categories/categories.formatter';

describe('Category Formatter', () => {
  describe('formatCategoryForResponse', () => {
    it('should format category with all fields correctly', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with null description', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: null,
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: null,
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with empty description', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: '',
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: '',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with inactive status', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        isActive: false,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: undefined,
        icon: undefined,
        isActive: false,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with special characters in name', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics & Gadgets',
        description: 'Electronic devices and gadgets',
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics & Gadgets',
        description: 'Electronic devices and gadgets',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with numbers in name', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Category 123',
        description: 'Category with numbers',
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Category 123',
        description: 'Category with numbers',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with very long description', () => {
      const longDescription = 'A'.repeat(500);
      const rawCategory = {
        id: 'cat1',
        name: 'Long Description Category',
        description: longDescription,
        isActive: true,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Long Description Category',
        description: longDescription,
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should format category with different date formats', () => {
      const rawCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        isActive: true,
        createdAt: new Date('2023-12-25T15:30:45.123Z'),
        updatedAt: new Date('2023-12-26T09:15:22.456Z'),
        deletedAt: null,
      };

      const formattedCategory = formatCategoryForResponse(rawCategory);

      expect(formattedCategory).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-12-25T15:30:45.123Z',
        updatedAt: '2023-12-26T09:15:22.456Z',
        deletedAt: null,
      });
    });
  });

  describe('formatCategoriesListForResponse', () => {
    it('should format list of categories correctly', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          isActive: true,
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Books',
          description: 'Books and literature',
          isActive: true,
          createdAt: new Date('2023-01-02T00:00:00Z'),
          updatedAt: new Date('2023-01-02T00:00:00Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(2);
      expect(formattedCategories[0]).toEqual({
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
      expect(formattedCategories[1]).toEqual({
        id: 'cat2',
        name: 'Books',
        description: 'Books and literature',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-02T00:00:00.000Z',
        updatedAt: '2023-01-02T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should handle empty categories list', () => {
      const rawCategories: any[] = [];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toEqual([]);
    });

    it('should handle single category in list', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Single Category',
          description: 'A single category',
          isActive: true,
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:00:00Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(1);
      expect(formattedCategories[0]).toEqual({
        id: 'cat1',
        name: 'Single Category',
        description: 'A single category',
        slug: undefined,
        icon: undefined,
        isActive: true,
        sortOrder: undefined,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      });
    });

    it('should handle categories with mixed active states', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Active Category',
          description: 'An active category',
          isActive: true,
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Inactive Category',
          description: 'An inactive category',
          isActive: false,
          createdAt: new Date('2023-01-02T00:00:00Z'),
          updatedAt: new Date('2023-01-02T00:00:00Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(2);
      expect(formattedCategories[0]?.isActive).toBe(true);
      expect(formattedCategories[1]?.isActive).toBe(false);
    });

    it('should handle categories with mixed description states', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Category with Description',
          description: 'A category with a description',
          isActive: true,
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Category without Description',
          description: null,
          isActive: true,
          createdAt: new Date('2023-01-02T00:00:00Z'),
          updatedAt: new Date('2023-01-02T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat3',
          name: 'Category with Empty Description',
          description: '',
          isActive: true,
          createdAt: new Date('2023-01-03T00:00:00Z'),
          updatedAt: new Date('2023-01-03T00:00:00Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(3);
      expect(formattedCategories[0]?.description).toBe(
        'A category with a description'
      );
      expect(formattedCategories[1]?.description).toBe(null);
      expect(formattedCategories[2]?.description).toBe('');
    });

    it('should handle categories with different date formats', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Category 1',
          description: 'First category',
          isActive: true,
          createdAt: new Date('2023-01-01T10:00:00.000Z'),
          updatedAt: new Date('2023-01-01T10:00:00.000Z'),
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Category 2',
          description: 'Second category',
          isActive: true,
          createdAt: new Date('2023-12-25T15:30:45.123Z'),
          updatedAt: new Date('2023-12-26T09:15:22.456Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(2);
      expect(formattedCategories[0]?.createdAt).toBe(
        '2023-01-01T10:00:00.000Z'
      );
      expect(formattedCategories[1]?.createdAt).toBe(
        '2023-12-25T15:30:45.123Z'
      );
      expect(formattedCategories[1]?.updatedAt).toBe(
        '2023-12-26T09:15:22.456Z'
      );
    });

    it('should handle categories with special characters and numbers', () => {
      const rawCategories = [
        {
          id: 'cat1',
          name: 'Electronics & Gadgets',
          description: 'Electronic devices and gadgets',
          isActive: true,
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Category 123',
          description: 'Category with numbers',
          isActive: true,
          createdAt: new Date('2023-01-02T00:00:00Z'),
          updatedAt: new Date('2023-01-02T00:00:00Z'),
          deletedAt: null,
        },
        {
          id: 'cat3',
          name: 'Special @#$%^&*()',
          description: 'Category with special characters',
          isActive: true,
          createdAt: new Date('2023-01-03T00:00:00Z'),
          updatedAt: new Date('2023-01-03T00:00:00Z'),
          deletedAt: null,
        },
      ];

      const formattedCategories =
        formatCategoriesListForResponse(rawCategories);

      expect(formattedCategories).toHaveLength(3);
      expect(formattedCategories[0]?.name).toBe('Electronics & Gadgets');
      expect(formattedCategories[1]?.name).toBe('Category 123');
      expect(formattedCategories[2]?.name).toBe('Special @#$%^&*()');
    });
  });
});
