import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { enhancedPaginationMiddleware } from '../../../middleware/enhanced-pagination';
import { MESSAGES } from '../../../constants/messages';

describe('Enhanced Pagination Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
    mockNext = jest.fn();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('Pagination parameters', () => {
    it('should set default pagination values when no query params provided', () => {
      mockRequest = {
        query: {},
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle custom page and limit values', () => {
      mockRequest = {
        query: {
          page: '3',
          limit: '25',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 3,
        limit: 25,
        offset: 50,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should enforce minimum page value', () => {
      mockRequest = {
        query: {
          page: '0',
          limit: '10',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should enforce maximum limit value', () => {
      mockRequest = {
        query: {
          page: '1',
          limit: '150',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 1,
        limit: 100,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle string query parameters', () => {
      mockRequest = {
        query: {
          page: '2',
          limit: '15',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 2,
        limit: 15,
        offset: 15,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Sorting parameters', () => {
    it('should set default sorting values', () => {
      mockRequest = {
        query: {},
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.sortBy).toBe('createdAt');
      expect(mockRequest.enhancedPagination?.sortOrder).toBe('desc');
    });

    it('should handle custom sortBy value', () => {
      mockRequest = {
        query: {
          sortBy: 'name',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.sortBy).toBe('name');
      expect(mockRequest.enhancedPagination?.sortOrder).toBe('desc');
    });

    it('should handle custom sortOrder value', () => {
      mockRequest = {
        query: {
          sortOrder: 'asc',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.sortOrder).toBe('asc');
    });

    it('should handle uppercase sortOrder values', () => {
      mockRequest = {
        query: {
          sortOrder: 'ASC',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.sortOrder).toBe('asc');
    });
  });

  describe('Filter parameters', () => {
    it('should extract filter parameters correctly', () => {
      mockRequest = {
        query: {
          page: '1',
          limit: '10',
          name: 'Electronics',
          isActive: 'true',
          category: 'tech',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.filters).toEqual({
        name: 'Electronics',
        isActive: 'true',
        category: 'tech',
      });
    });

    it('should exclude pagination and sorting parameters from filters', () => {
      mockRequest = {
        query: {
          page: '2',
          limit: '20',
          sortBy: 'name',
          sortOrder: 'asc',
          name: 'Electronics',
          isActive: 'true',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.filters).toEqual({
        name: 'Electronics',
        isActive: 'true',
      });
    });

    it('should handle empty filter values', () => {
      mockRequest = {
        query: {
          name: '',
          description: '   ',
          isActive: 'true',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.filters).toEqual({
        isActive: 'true',
      });
    });

    it('should handle undefined filter values', () => {
      mockRequest = {
        query: {
          name: 'Electronics',
          description: undefined,
          isActive: 'true',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination?.filters).toEqual({
        name: 'Electronics',
        isActive: 'true',
      });
    });
  });

  describe('Error handling', () => {
    it('should handle parsing errors gracefully', () => {
      mockRequest = {
        query: {
          page: 'invalid',
          limit: 'also-invalid',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 1,
        limit: 10,
        offset: 0,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle mixed valid and invalid parameters', () => {
      mockRequest = {
        query: {
          page: 'invalid',
          limit: '25',
          sortBy: 'name',
          sortOrder: 'invalid',
          name: 'Electronics',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 1,
        limit: 25,
        offset: 0,
        sortBy: 'name',
        sortOrder: 'desc',
        filters: {
          name: 'Electronics',
        },
      });
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('Complex scenarios', () => {
    it('should handle all parameters together correctly', () => {
      mockRequest = {
        query: {
          page: '3',
          limit: '15',
          sortBy: 'name',
          sortOrder: 'asc',
          name: 'Electronics',
          isActive: 'true',
          category: 'tech',
          q: 'search query',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 3,
        limit: 15,
        offset: 30,
        sortBy: 'name',
        sortOrder: 'asc',
        filters: {
          name: 'Electronics',
          isActive: 'true',
          category: 'tech',
          q: 'search query',
        },
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle edge case with maximum values', () => {
      mockRequest = {
        query: {
          page: '999',
          limit: '100',
          sortBy: 'updatedAt',
          sortOrder: 'desc',
        },
      };

      enhancedPaginationMiddleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.enhancedPagination).toEqual({
        page: 999,
        limit: 100,
        offset: 99800,
        sortBy: 'updatedAt',
        sortOrder: 'desc',
        filters: {},
      });
      expect(mockNext).toHaveBeenCalled();
    });
  });
});
