import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  authorize,
  requireRole,
  requireAnyRole,
} from '../../../middleware/rbac';
import { MESSAGES } from '../../../constants/messages';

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

  describe('authorize function', () => {
    it('should allow access when user has one of the required roles', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = authorize(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should allow access when user has another required role', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = authorize(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny access when user has none of the required roles', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = authorize(['admin']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: admin',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      mockRequest = {};

      const middleware = authorize(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'User not authenticated',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should work with single role array', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = authorize(['admin']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should work with empty role array', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'admin' },
      };

      const middleware = authorize([]);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: ',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should show correct error message with multiple required roles', () => {
      mockRequest = {
        user: { id: 'user-id', role: 'client' },
      };

      const middleware = authorize(['admin', 'super-admin']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: admin, super-admin',
      });
    });
  });

  describe('requireRole function (backward compatibility)', () => {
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

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: admin',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      mockRequest = {};

      const middleware = requireRole('admin');
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'User not authenticated',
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

  describe('requireAnyRole function (backward compatibility)', () => {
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

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: admin',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should deny access when user is not authenticated', () => {
      mockRequest = {};

      const middleware = requireAnyRole(['admin', 'client']);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'User not authenticated',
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

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: 'Access denied. Required roles: ',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
