import { StatusCodes } from 'http-status-codes';
import { Op } from 'sequelize';
import categoriesService from '../../../modules/categories/categories.service';
import { Category } from '../../../database/models/Category';
import { Product } from '../../../database/models/Product';
import { MESSAGES } from '../../../constants/messages';

// Mock the database models
jest.mock('../../../database/models/Category');
jest.mock('../../../database/models/Product');

const mockedCategory = Category as jest.Mocked<typeof Category>;
const mockedProduct = Product as jest.Mocked<typeof Product>;

describe('Categories Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllCategoriesWithPagination', () => {
    it('should return categories with pagination successfully', async () => {
      const mockCategories = [
        {
          id: 'cat1',
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Books',
          description: 'Books and literature',
          slug: 'books',
          icon: '📚',
          isActive: true,
          sortOrder: 2,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        },
      ];

      const paginationOptions = {
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      };

      mockedCategory.findAndCountAll.mockResolvedValue({
        rows: mockCategories,
        count: 2,
      } as any);

      const result =
        await categoriesService.getAllCategoriesWithPagination(
          paginationOptions
        );

      expect(result).toEqual({
        data: mockCategories,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1,
        },
      });
    });

    it('should handle empty results', async () => {
      const paginationOptions = {
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      };

      mockedCategory.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 0,
      } as any);

      const result =
        await categoriesService.getAllCategoriesWithPagination(
          paginationOptions
        );

      expect(result).toEqual({
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      });
    });

    it('should apply filters correctly', async () => {
      const paginationOptions = {
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: { name: 'Electronics' },
      };

      mockedCategory.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 0,
      } as any);

      await categoriesService.getAllCategoriesWithPagination(paginationOptions);

      expect(mockedCategory.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
            deletedAt: null,
          }),
        })
      );
    });
  });

  describe('getCategoryById', () => {
    it('should return category by ID successfully', async () => {
      const mockCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: '🔌',
        isActive: true,
        sortOrder: 1,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      };

      mockedCategory.findOne.mockResolvedValue(mockCategory as any);

      const result = await categoriesService.getCategoryById('cat1');

      expect(result).toEqual(mockCategory);
      expect(mockedCategory.findOne).toHaveBeenCalledWith({
        where: { id: 'cat1', isActive: true, deletedAt: null },
      });
    });

    it('should throw error when category not found', async () => {
      mockedCategory.findOne.mockResolvedValue(null);

      await expect(categoriesService.getCategoryById('cat999')).rejects.toThrow(
        'Category not found'
      );
    });
  });

  describe('createNewCategory', () => {
    it('should create category successfully', async () => {
      const categoryData = {
        name: 'New Category',
        description: 'A new category description',
        isActive: true,
      };

      const mockCreatedCategory = {
        id: 'cat123',
        ...categoryData,
        slug: 'new-category',
        icon: '📁',
        sortOrder: 0,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
      };

      mockedCategory.create.mockResolvedValue(mockCreatedCategory as any);

      const result = await categoriesService.createNewCategory(categoryData);

      expect(result).toEqual(mockCreatedCategory);
      expect(mockedCategory.create).toHaveBeenCalledWith({
        name: 'New Category',
        description: 'A new category description',
        isActive: true,
        slug: undefined,
        icon: undefined,
        sortOrder: 0,
      });
    });

    it('should handle creation errors', async () => {
      const categoryData = {
        name: 'New Category',
        description: 'A new category description',
        isActive: true,
      };

      mockedCategory.create.mockRejectedValue(new Error('Database error'));

      await expect(
        categoriesService.createNewCategory(categoryData)
      ).rejects.toThrow('Database error');
    });
  });

  describe('updateCategoryById', () => {
    it('should update category successfully', async () => {
      const updateData = {
        name: 'Updated Category',
        description: 'Updated description',
      };

      const mockCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: '🔌',
        isActive: true,
        sortOrder: 1,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
        update: jest.fn().mockResolvedValue({
          id: 'cat1',
          name: 'Updated Category',
          description: 'Updated description',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        }),
      };

      mockedCategory.findByPk.mockResolvedValue(mockCategory as any);

      const result = await categoriesService.updateCategoryById(
        'cat1',
        updateData
      );

      expect(result).toEqual(
        expect.objectContaining({
          id: 'cat1',
          name: 'Updated Category',
          description: 'Updated description',
        })
      );
      expect(mockedCategory.findByPk).toHaveBeenCalledWith('cat1');
      expect(mockCategory.update).toHaveBeenCalledWith(updateData);
    });

    it('should throw error when category not found for update', async () => {
      const updateData = { name: 'Updated Category' };

      mockedCategory.findByPk.mockResolvedValue(null);

      await expect(
        categoriesService.updateCategoryById('cat999', updateData)
      ).rejects.toThrow('Category not found');
    });
  });

  describe('softDeleteCategoryById', () => {
    it('should soft delete category successfully', async () => {
      const mockCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: '🔌',
        isActive: true,
        sortOrder: 1,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
        $count: jest.fn().mockResolvedValue(0),
        destroy: jest.fn().mockResolvedValue(undefined),
      };

      mockedCategory.findByPk.mockResolvedValue(mockCategory as any);

      const result = await categoriesService.softDeleteCategoryById('cat1');

      expect(result).toEqual({ message: 'Category deleted successfully' });
      expect(mockedCategory.findByPk).toHaveBeenCalledWith('cat1');
      expect(mockCategory.$count).toHaveBeenCalledWith('products');
      expect(mockCategory.destroy).toHaveBeenCalled();
    });

    it('should throw error when category not found for deletion', async () => {
      mockedCategory.findByPk.mockResolvedValue(null);

      await expect(
        categoriesService.softDeleteCategoryById('cat999')
      ).rejects.toThrow('Category not found');
    });
  });

  describe('getCategoryWithProducts', () => {
    it('should return category with products successfully', async () => {
      const mockCategory = {
        id: 'cat1',
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: '🔌',
        isActive: true,
        sortOrder: 1,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
        deletedAt: null,
        products: [
          {
            id: 'prod1',
            name: 'Laptop',
            price: 999.99,
            stock: 10,
            categoryId: 'cat1',
            isActive: true,
          },
          {
            id: 'prod2',
            name: 'Smartphone',
            price: 599.99,
            stock: 25,
            categoryId: 'cat1',
            isActive: true,
          },
        ],
      };

      // Mock the sequelize models
      (mockedCategory as any).sequelize = {
        models: {
          Product: mockedProduct,
        },
      };

      mockedCategory.findOne.mockResolvedValue(mockCategory as any);

      const result = await categoriesService.getCategoryWithProducts('cat1');

      expect(result).toEqual(
        expect.objectContaining({
          id: 'cat1',
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
        })
      );
      expect(mockedCategory.findOne).toHaveBeenCalledWith({
        where: { id: 'cat1', isActive: true },
        include: expect.arrayContaining([
          expect.objectContaining({ model: mockedProduct, as: 'products' }),
        ]),
      });
    });

    it('should throw error when category with products not found', async () => {
      mockedCategory.findOne.mockResolvedValue(null);

      await expect(
        categoriesService.getCategoryWithProducts('cat999')
      ).rejects.toThrow('Category not found');
    });
  });

  describe('searchCategories', () => {
    it('should search categories successfully', async () => {
      const searchTerm = 'electronics';
      const mockCategories = [
        {
          id: 'cat1',
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        },
      ];

      mockedCategory.findAll.mockResolvedValue(mockCategories as any);

      const result = await categoriesService.searchCategories(searchTerm);

      expect(result).toEqual(mockCategories);
      expect(mockedCategory.findAll).toHaveBeenCalledWith({
        where: {
          [Op.or]: [
            { name: { [Op.iLike]: '%electronics%' } },
            { description: { [Op.iLike]: '%electronics%' } },
            { slug: { [Op.iLike]: '%electronics%' } },
          ],
          isActive: true,
          deletedAt: null,
        },
        order: [['name', 'ASC']],
      });
    });

    it('should return empty array when no categories found', async () => {
      const searchTerm = 'nonexistent';

      mockedCategory.findAll.mockResolvedValue([] as any);

      const result = await categoriesService.searchCategories(searchTerm);

      expect(result).toEqual([]);
    });
  });

  describe('getActiveCategories', () => {
    it('should return only active categories', async () => {
      const mockCategories = [
        {
          id: 'cat1',
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        },
        {
          id: 'cat2',
          name: 'Books',
          description: 'Books and literature',
          slug: 'books',
          icon: '📚',
          isActive: true,
          sortOrder: 2,
          createdAt: '2023-01-01T00:00:00.000Z',
          updatedAt: '2023-01-01T00:00:00.000Z',
          deletedAt: null,
        },
      ];

      mockedCategory.findAll.mockResolvedValue(mockCategories as any);

      const result = await categoriesService.getActiveCategories();

      expect(result).toEqual(mockCategories);
      expect(mockedCategory.findAll).toHaveBeenCalledWith({
        where: { isActive: true, deletedAt: null },
        order: [
          ['sortOrder', 'ASC'],
          ['name', 'ASC'],
        ],
      });
    });

    it('should return empty array when no active categories', async () => {
      mockedCategory.findAll.mockResolvedValue([] as any);

      const result = await categoriesService.getActiveCategories();

      expect(result).toEqual([]);
    });
  });

  describe('checkCategoryExists', () => {
    it('should return true when category exists', async () => {
      mockedCategory.findOne.mockResolvedValue({ id: 'cat1' } as any);

      const result = await categoriesService.checkCategoryExists('cat1');

      expect(result).toBe(true);
      expect(mockedCategory.findOne).toHaveBeenCalledWith({
        where: { id: 'cat1', isActive: true, deletedAt: null },
        attributes: ['id'],
      });
    });

    it('should return false when category does not exist', async () => {
      mockedCategory.findOne.mockResolvedValue(null);

      const result = await categoriesService.checkCategoryExists('cat999');

      expect(result).toBe(false);
    });
  });

  describe('getCategoryStats', () => {
    it('should return category statistics successfully', async () => {
      const mockStats = [
        {
          id: 'cat1',
          name: 'Electronics',
          getDataValue: jest.fn(field => {
            switch (field) {
              case 'productCount':
                return '15';
              case 'totalStock':
                return '150';
              case 'averagePrice':
                return '299.99';
              default:
                return undefined;
            }
          }),
        },
        {
          id: 'cat2',
          name: 'Books',
          getDataValue: jest.fn(field => {
            switch (field) {
              case 'productCount':
                return '8';
              case 'totalStock':
                return '200';
              case 'averagePrice':
                return '19.99';
              default:
                return undefined;
            }
          }),
        },
      ];

      // Mock the sequelize connection
      (mockedCategory as any).sequelize = {
        literal: jest.fn(query => query),
      };

      mockedCategory.findAll.mockResolvedValue(mockStats as any);

      const result = await categoriesService.getCategoryStats();

      expect(result).toEqual([
        {
          categoryId: 'cat1',
          categoryName: 'Electronics',
          productCount: 15,
          totalStock: 150,
          averagePrice: 299.99,
        },
        {
          categoryId: 'cat2',
          categoryName: 'Books',
          productCount: 8,
          totalStock: 200,
          averagePrice: 19.99,
        },
      ]);
      expect(mockedCategory.findAll).toHaveBeenCalledWith({
        attributes: expect.arrayContaining([
          'id',
          'name',
          [expect.any(String), 'productCount'],
          [expect.any(String), 'totalStock'],
          [expect.any(String), 'averagePrice'],
        ]),
        where: { isActive: true },
        group: ['Category.id', 'Category.name'],
        order: [[expect.any(String), 'DESC']],
      });
    });

    it('should return empty array when no category stats available', async () => {
      mockedCategory.findAll.mockResolvedValue([] as any);

      const result = await categoriesService.getCategoryStats();

      expect(result).toEqual([]);
    });
  });
});
