import {
  buildEnhancedListOptions,
  buildPaginationResponse,
} from '../../../utils/enhanced-query';
import { EnhancedPagination } from '../../../middleware/enhanced-pagination';

describe('Enhanced Query Utils', () => {
  describe('buildEnhancedListOptions', () => {
    const mockEnhancedPagination: EnhancedPagination = {
      page: 1,
      limit: 10,
      offset: 0,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      filters: {},
    };

    it('should build basic query options with defaults', () => {
      const result = buildEnhancedListOptions(mockEnhancedPagination);

      expect(result).toEqual({
        where: {},
        order: [['createdAt', 'DESC']],
        limit: 10,
        offset: 0,
      });
    });

    it('should build query options with custom sorting', () => {
      const pagination = {
        ...mockEnhancedPagination,
        sortBy: 'name',
        sortOrder: 'asc' as const,
      };

      const result = buildEnhancedListOptions(pagination);

      expect(result).toEqual({
        where: {},
        order: [['name', 'ASC']],
        limit: 10,
        offset: 0,
      });
    });

    it('should apply filters for allowed fields', () => {
      const pagination = {
        ...mockEnhancedPagination,
        filters: {
          name: 'Electronics',
          isActive: 'true',
          category: 'tech',
        },
      };

      const allowedFilters = ['name', 'isActive'];
      const result = buildEnhancedListOptions(pagination, allowedFilters);

      expect(result.where).toEqual({
        name: 'Electronics',
        isActive: 'true',
      });
      expect(result.order).toEqual([['createdAt', 'DESC']]);
    });

    it('should apply search across multiple fields when q parameter is present', () => {
      const pagination = {
        ...mockEnhancedPagination,
        filters: {
          q: 'electronics',
          name: 'Electronics',
        },
      };

      const searchFields = ['name', 'description', 'slug'];
      const result = buildEnhancedListOptions(pagination, [], searchFields);

      expect(result.where).toEqual({
        name: 'Electronics',
        [require('sequelize').Op.or]: [
          { name: { [require('sequelize').Op.iLike]: '%electronics%' } },
          { description: { [require('sequelize').Op.iLike]: '%electronics%' } },
          { slug: { [require('sequelize').Op.iLike]: '%electronics%' } },
        ],
      });
    });

    it('should handle empty filters object', () => {
      const pagination = {
        ...mockEnhancedPagination,
        filters: {},
      };

      const result = buildEnhancedListOptions(pagination);

      expect(result.where).toEqual({});
    });

    it('should handle undefined filters', () => {
      const pagination = {
        ...mockEnhancedPagination,
        filters: undefined as any,
      };

      const result = buildEnhancedListOptions(pagination);

      expect(result.where).toEqual({});
    });

    it('should combine filters and search correctly', () => {
      const pagination = {
        ...mockEnhancedPagination,
        filters: {
          q: 'electronics',
          name: 'Electronics',
          isActive: 'true',
        },
      };

      const allowedFilters = ['name', 'isActive'];
      const searchFields = ['name', 'description'];
      const result = buildEnhancedListOptions(
        pagination,
        allowedFilters,
        searchFields
      );

      expect(result.where).toEqual({
        name: 'Electronics',
        isActive: 'true',
        [require('sequelize').Op.or]: [
          { name: { [require('sequelize').Op.iLike]: '%electronics%' } },
          { description: { [require('sequelize').Op.iLike]: '%electronics%' } },
        ],
      });
    });

    it('should handle case sensitivity in sortOrder', () => {
      const pagination = {
        ...mockEnhancedPagination,
        sortOrder: 'asc' as const,
      };

      const result = buildEnhancedListOptions(pagination);

      expect(result.order).toEqual([['createdAt', 'ASC']]);
    });

    it('should handle custom pagination values', () => {
      const pagination = {
        ...mockEnhancedPagination,
        page: 3,
        limit: 25,
        offset: 50,
      };

      const result = buildEnhancedListOptions(pagination);

      expect(result.limit).toBe(25);
      expect(result.offset).toBe(50);
    });
  });

  describe('buildPaginationResponse', () => {
    it('should build pagination response with correct structure', () => {
      const data = [{ id: '1', name: 'Test' }];
      const total = 100;
      const page = 2;
      const limit = 25;

      const result = buildPaginationResponse(data, total, page, limit);

      expect(result).toEqual({
        data: [{ id: '1', name: 'Test' }],
        pagination: {
          total: 100,
          totalPages: 4,
          page: 2,
          limit: 25,
        },
      });
    });

    it('should calculate totalPages correctly', () => {
      const testCases = [
        { total: 100, limit: 10, expected: 10 },
        { total: 100, limit: 25, expected: 4 },
        { total: 50, limit: 100, expected: 1 },
        { total: 0, limit: 10, expected: 0 },
        { total: 1, limit: 10, expected: 1 },
      ];

      testCases.forEach(({ total, limit, expected }) => {
        const result = buildPaginationResponse([], total, 1, limit);
        expect(result.pagination.totalPages).toBe(expected);
      });
    });

    it('should handle edge cases', () => {
      // Zero total
      const result1 = buildPaginationResponse([], 0, 1, 10);
      expect(result1.pagination.totalPages).toBe(0);

      // Single item
      const result2 = buildPaginationResponse([{ id: '1' }], 1, 1, 10);
      expect(result2.pagination.totalPages).toBe(1);

      // Large numbers
      const result3 = buildPaginationResponse([], 1000000, 1, 100);
      expect(result3.pagination.totalPages).toBe(10000);
    });

    it('should preserve data structure', () => {
      const complexData = [
        { id: '1', name: 'Test', metadata: { active: true } },
        { id: '2', name: 'Another', metadata: { active: false } },
      ];

      const result = buildPaginationResponse(complexData, 2, 1, 10);

      expect(result.data).toEqual(complexData);
      expect(result.data[0]!.metadata.active).toBe(true);
      expect(result.data[1]!.metadata.active).toBe(false);
    });
  });
});
