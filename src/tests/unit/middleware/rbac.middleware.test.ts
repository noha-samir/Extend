import { Request, Response, NextFunction } from 'express';
import { requireRole, requireAnyRole } from '../../../middleware/rbac';

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'admin' | 'client' };
    }
  }
}

describe('RBAC Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockNext = jest.fn();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe('requireRole', () => {
    it('should allow access when user has required role', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = requireRole('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny access when user has different role', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = requireRole('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Forbidden',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      mockRequest = {};

      const middleware = requireRole('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Forbidden',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow client role access', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = requireRole('client');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('requireAnyRole', () => {
    it('should allow access when user has one of the required roles', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = requireAnyRole(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should allow access when user has another required role', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = requireAnyRole(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny access when user has none of the required roles', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = requireAnyRole(['admin']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Forbidden',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      mockRequest = {};

      const middleware = requireAnyRole(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Forbidden',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should work with single role array', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = requireAnyRole(['admin']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should work with empty role array', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = requireAnyRole([]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Forbidden',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
