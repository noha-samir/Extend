import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import categoryController from '../../../modules/categories/categories.controller';
import categoryService from '../../../modules/categories/categories.service';
import { EnhancedPagination } from '../../../middleware/enhanced-pagination';
import { createNextMock } from '../../helpers/test-helpers';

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
jest.mock('../../../database/models/Category', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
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

jest.mock('../../../database/index', () => ({
  __esModule: true,
  default: {
    sync: jest.fn(),
    authenticate: jest.fn(),
  },
}));

// Mock the CategoryService
jest.mock('../../../modules/categories/categories.service');

const mockCategoryService = categoryService as jest.Mocked<
  typeof categoryService
>;

const mockCategory = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Electronics',
  description: 'Electronic devices and accessories',
  slug: 'electronics',
  icon: '🔌',
  isActive: true,
  sortOrder: 1,
  createdAt: '2023-01-01T00:00:00.000Z',
  updatedAt: '2023-01-01T00:00:00.000Z',
};

const mockPaginationResult = {
  data: [mockCategory],
  pagination: {
    total: 1,
    totalPages: 1,
    page: 1,
    limit: 10,
  },
};

describe('CategoryController', () => {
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
    it('should create category successfully', async () => {
      mockRequest = {
        body: {
          name: 'Electronics',
          description: 'Electronic devices and accessories',
          slug: 'electronics',
          icon: '🔌',
          isActive: true,
          sortOrder: 1,
        },
      };

      mockCategoryService.createNewCategory.mockResolvedValue(mockCategory);

      await categoryController.create(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.createNewCategory).toHaveBeenCalledWith({
        name: 'Electronics',
        description: 'Electronic devices and accessories',
        slug: 'electronics',
        icon: '🔌',
        isActive: true,
        sortOrder: 1,
      });
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(jsonMock).toHaveBeenCalledWith(mockCategory);
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        body: {
          name: '', // Invalid: empty name
        },
      };

      await categoryController.create(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
        errors: expect.any(Array),
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        body: {
          name: 'Electronics',
        },
      };

      mockCategoryService.createNewCategory.mockRejectedValue(
        new Error('Database error')
      );

      const next = createNextMock();
      await categoryController.create(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('get', () => {
    it('should return category when found', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
      };

      mockCategoryService.getCategoryById.mockResolvedValue(mockCategory);

      await categoryController.get(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.getCategoryById).toHaveBeenCalledWith(
        'test-category-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockCategory);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await categoryController.get(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category ID is required',
      });
    });

    it('should return 404 when category not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockCategoryService.getCategoryById.mockRejectedValue(
        new Error('Category not found')
      );

      const next = createNextMock();
      await categoryController.get(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('getBySlug', () => {
    it('should return category when found by slug', async () => {
      mockRequest = {
        params: { slug: 'electronics' },
      };

      mockCategoryService.getCategoryBySlug.mockResolvedValue(mockCategory);

      await categoryController.getBySlug(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.getCategoryBySlug).toHaveBeenCalledWith(
        'electronics'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockCategory);
    });

    it('should return 400 when slug is missing', async () => {
      mockRequest = {
        params: {},
      };

      await categoryController.getBySlug(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category slug is required',
      });
    });
  });

  describe('list with enhanced pagination', () => {
    it('should return paginated category list with enhanced pagination', async () => {
      mockRequest = {
        query: {
          page: '1',
          limit: '10',
          sortBy: 'name',
          sortOrder: 'asc',
          name: 'Electronics',
          isActive: 'true',
        },
      };

      mockCategoryService.getAllCategoriesWithEnhancedPagination.mockResolvedValue(
        mockPaginationResult
      );

      await categoryController.list(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(
        mockCategoryService.getAllCategoriesWithEnhancedPagination
      ).toHaveBeenCalledWith(mockRequest);
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });

    it('should handle validation errors for query parameters', async () => {
      mockRequest = {
        query: {
          page: '0', // Invalid: page must be >= 1
          limit: '1000', // Invalid: limit must be <= 100
          sortOrder: 'invalid', // Invalid: must be 'asc' or 'desc'
        },
      };

      await categoryController.list(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
        errors: expect.any(Array),
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        query: { page: '1', limit: '10' },
      };

      mockCategoryService.getAllCategoriesWithEnhancedPagination.mockRejectedValue(
        new Error('Database error')
      );

      const next = createNextMock();
      await categoryController.list(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('listActive', () => {
    it('should return active categories successfully', async () => {
      const activeCategories = [mockCategory];
      mockCategoryService.getActiveCategories.mockResolvedValue(
        activeCategories
      );

      await categoryController.listActive(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.getActiveCategories).toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(activeCategories);
    });
  });

  describe('search with enhanced pagination', () => {
    it('should return search results with enhanced pagination', async () => {
      mockRequest = {
        query: {
          q: 'electronics',
          page: '1',
          limit: '10',
          sortBy: 'name',
          sortOrder: 'asc',
        },
      };

      mockCategoryService.getCategoriesBySearch.mockResolvedValue(
        mockPaginationResult
      );

      await categoryController.search(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.getCategoriesBySearch).toHaveBeenCalledWith(
        'electronics',
        mockRequest
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockPaginationResult);
    });

    it('should return 400 when search query is missing', async () => {
      mockRequest = {
        query: {},
      };

      await categoryController.search(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Search query is required',
      });
    });

    it('should return 400 when search query is empty', async () => {
      mockRequest = {
        query: { q: '' },
      };

      await categoryController.search(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Search query is required',
      });
    });
  });

  describe('update', () => {
    it('should update category successfully', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
        body: {
          name: 'Updated Electronics',
          description: 'Updated description',
        },
      };

      const updatedCategory = {
        ...mockCategory,
        name: 'Updated Electronics',
        description: 'Updated description',
      };
      mockCategoryService.updateCategoryById.mockResolvedValue(updatedCategory);

      await categoryController.update(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.updateCategoryById).toHaveBeenCalledWith(
        'test-category-id',
        {
          name: 'Updated Electronics',
          description: 'Updated description',
        }
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(updatedCategory);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { name: 'Updated Name' },
      };

      await categoryController.update(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category ID is required',
      });
    });

    it('should handle validation errors', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
        body: {
          name: '', // Invalid: empty name
        },
      };

      await categoryController.update(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: expect.any(String),
        errors: expect.any(Array),
      });
    });
  });

  describe('softDelete', () => {
    it('should soft delete category successfully', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
      };

      mockCategoryService.softDeleteCategoryById.mockResolvedValue({
        message: 'Category deleted successfully',
      });

      await categoryController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(mockCategoryService.softDeleteCategoryById).toHaveBeenCalledWith(
        'test-category-id'
      );
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category deleted successfully',
      });
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await categoryController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category ID is required',
      });
    });

    it('should return 404 when category not found', async () => {
      mockRequest = {
        params: { id: 'non-existent-id' },
      };

      mockCategoryService.softDeleteCategoryById.mockRejectedValue(
        new Error('Category not found')
      );

      const next = createNextMock();
      await categoryController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });

    it('should return 400 when category has products', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
      };

      mockCategoryService.softDeleteCategoryById.mockRejectedValue(
        new Error('Cannot delete category with existing products')
      );

      const next = createNextMock();
      await categoryController.softDelete(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });

  describe('restore', () => {
    it('should restore category successfully', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
      };

      mockCategoryService.restoreDeletedCategoryById.mockResolvedValue(
        mockCategory
      );

      await categoryController.restore(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(
        mockCategoryService.restoreDeletedCategoryById
      ).toHaveBeenCalledWith('test-category-id');
      expect(statusMock).toHaveBeenCalledWith(StatusCodes.OK);
      expect(jsonMock).toHaveBeenCalledWith(mockCategory);
    });

    it('should return 400 when ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await categoryController.restore(
        mockRequest as Request,
        mockResponse as Response,
        createNextMock()
      );

      expect(statusMock).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Category ID is required',
      });
    });

    it('should handle service errors', async () => {
      mockRequest = {
        params: { id: 'test-category-id' },
      };

      mockCategoryService.restoreDeletedCategoryById.mockRejectedValue(
        new Error('Category is not deleted')
      );

      const next = createNextMock();
      await categoryController.restore(
        mockRequest as Request,
        mockResponse as Response,
        next
      );

      expect(next).toHaveBeenCalled();
    });
  });
});
