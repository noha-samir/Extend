import { buildListOptions } from '../../../utils/query';
import { Op } from 'sequelize';

describe('Query Utils', () => {
  describe('buildListOptions', () => {
    it('should build basic query options without filters', () => {
      const query = {
        page: '1',
        limit: '10',
        sort: 'createdAt:desc',
      };

      const allowedFilters = ['status', 'category'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {},
        order: [['createdAt', 'DESC']],
      });
    });

    it('should build query options with allowed filters', () => {
      const query = {
        page: '1',
        limit: '10',
        status: 'active',
        category: 'electronics',
        invalidFilter: 'should-be-ignored',
      };

      const allowedFilters = ['status', 'category'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {
          status: 'active',
          category: 'electronics',
        },
        order: [['createdAt', 'DESC']],
      });
    });

    it('should handle search query parameter', () => {
      const query = {
        q: 'search term',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {
          name: { [Op.like]: '%search term%' },
        },
        order: [['createdAt', 'DESC']],
      });
    });

    it('should handle multiple search fields', () => {
      const query = {
        q: 'test',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.where).toHaveProperty('name');
      expect((result.where as any).name).toEqual({ [Op.like]: '%test%' });
      expect(result.order).toEqual([['createdAt', 'DESC']]);
    });

    it('should build order clause from sort parameter', () => {
      const query = {
        sort: 'name:asc,createdAt:desc',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.order).toEqual([
        ['name', 'ASC'],
        ['createdAt', 'DESC'],
      ]);
    });

    it('should handle single sort field', () => {
      const query = {
        sort: 'name:asc',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.order).toEqual([['name', 'ASC']]);
    });

    it('should handle invalid sort format gracefully', () => {
      const query = {
        sort: 'invalid-sort-format',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.order).toEqual([['invalid-sort-format', 'ASC']]);
    });

    it('should handle mixed valid and invalid sort fields', () => {
      const query = {
        sort: 'name:asc,invalid,createdAt:desc',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.order).toEqual([
        ['name', 'ASC'],
        ['invalid', 'ASC'],
        ['createdAt', 'DESC'],
      ]);
    });

    it('should handle empty query object', () => {
      const query = {};
      const allowedFilters = ['status', 'category'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {},
        order: [['createdAt', 'DESC']],
      });
    });

    it('should handle query with only pagination parameters', () => {
      const query = {
        page: '2',
        limit: '20',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {},
        order: [['createdAt', 'DESC']],
      });
    });

    it('should ignore non-string filter values', () => {
      const query = {
        status: 123,
        category: null,
        isActive: true,
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'category', 'isActive'];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {
          status: 123,
          category: null,
          isActive: true,
        },
        order: [['createdAt', 'DESC']],
      });
    });

    it('should handle empty allowed filters array', () => {
      const query = {
        status: 'active',
        category: 'electronics',
        page: '1',
        limit: '10',
      };

      const allowedFilters: string[] = [];

      const result = buildListOptions(query, allowedFilters);

      expect(result).toEqual({
        where: {},
        order: [['createdAt', 'DESC']],
      });
    });

    it('should combine filters and search', () => {
      const query = {
        status: 'active',
        q: 'search term',
        sort: 'name:asc',
        page: '1',
        limit: '10',
      };

      const allowedFilters = ['status', 'name'];

      const result = buildListOptions(query, allowedFilters);

      expect(result.where).toHaveProperty('status', 'active');
      expect(result.where).toHaveProperty('name');
      expect(result.order).toEqual([['name', 'ASC']]);
    });
  });
});
