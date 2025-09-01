import { Request, Response, NextFunction } from 'express';
import { paginationMiddleware } from '../../../middleware/pagination';

describe('Pagination Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockNext = jest.fn();
    mockResponse = {};
  });

  it('should set default pagination values when no query params provided', () => {
    mockRequest = {
      query: {},
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 1,
      limit: 10,
      offset: 0,
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should parse pagination query parameters correctly', () => {
    mockRequest = {
      query: {
        page: '2',
        limit: '20',
        sort: 'createdAt:desc',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 2,
      limit: 20,
      offset: 20,
      sort: 'createdAt:desc',
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should handle string page and limit values', () => {
    mockRequest = {
      query: {
        page: '3',
        limit: '15',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 3,
      limit: 15,
      offset: 30,
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should set minimum values for invalid page and limit', () => {
    mockRequest = {
      query: {
        page: '-1',
        limit: '0',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 1,
      limit: 10,
      offset: 0,
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should set maximum limit when exceeded', () => {
    mockRequest = {
      query: {
        page: '1',
        limit: '150',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 1,
      limit: 100,
      offset: 0,
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should handle non-numeric page and limit values', () => {
    mockRequest = {
      query: {
        page: 'invalid',
        limit: 'not-a-number',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 1,
      limit: 10,
      offset: 0,
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should handle sort parameter', () => {
    mockRequest = {
      query: {
        page: '1',
        limit: '10',
        sort: 'name:asc,createdAt:desc',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 1,
      limit: 10,
      offset: 0,
      sort: 'name:asc,createdAt:desc',
    });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should calculate offset correctly', () => {
    mockRequest = {
      query: {
        page: '5',
        limit: '25',
      },
    };

    paginationMiddleware(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockRequest.pagination).toEqual({
      page: 5,
      limit: 25,
      offset: 100, // (5-1) * 25
      sort: undefined,
    });
    expect(mockNext).toHaveBeenCalled();
  });
});
