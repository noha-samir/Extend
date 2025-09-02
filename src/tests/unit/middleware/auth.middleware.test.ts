import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { authenticate, auth } from '../../../middleware/auth';
import { MESSAGES } from '../../../constants/messages';

// Mock JWT
jest.mock('jsonwebtoken');

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'admin' | 'client' };
    }
  }
}

describe('Authentication Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockNext = jest.fn();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    process.env.JWT_SECRET = 'test-secret';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('authenticate function', () => {
    it('should return 401 when Authorization header is missing', () => {
      mockRequest = {
        headers: {},
      };

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Missing Authorization header',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when Authorization header format is invalid', () => {
      mockRequest = {
        headers: {
          authorization: 'InvalidFormat token123',
        },
      };

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when token is missing after Bearer', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer ',
        },
      };

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token format',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when JWT verification fails', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when token is expired', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      const expiredPayload = {
        sub: 'user-id',
        role: 'admin' as const,
        exp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        iat: Math.floor(Date.now() / 1000) - 7200, // 2 hours ago
      };

      (jwt.verify as jest.Mock).mockReturnValue(expiredPayload);

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Token expired',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should successfully authenticate and attach user info when token is valid', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      const validPayload = {
        sub: 'user-id',
        role: 'admin' as const,
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
        iat: Math.floor(Date.now() / 1000),
      };

      (jwt.verify as jest.Mock).mockReturnValue(validPayload);

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toEqual({
        id: 'user-id',
        role: 'admin',
      });
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('should handle client role correctly', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      const validPayload = {
        sub: 'client-user-id',
        role: 'client' as const,
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
      };

      (jwt.verify as jest.Mock).mockReturnValue(validPayload);

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toEqual({
        id: 'client-user-id',
        role: 'client',
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should return 401 when JWT verification throws an error', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Unexpected error');
      });

      authenticate(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(
        StatusCodes.UNAUTHORIZED
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('auth function (backward compatibility)', () => {
    it('should call authenticate when required is true', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer valid-token-format',
        },
      };

      const validPayload = {
        sub: 'user-id',
        role: 'admin' as const,
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
      };

      (jwt.verify as jest.Mock).mockReturnValue(validPayload);

      const middleware = auth(true);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockRequest.user).toEqual({
        id: 'user-id',
        role: 'admin',
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should proceed without authentication when required is false and no token', () => {
      mockRequest = {
        headers: {},
      };

      const middleware = auth(false);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should proceed without authentication when required is false and invalid token', () => {
      mockRequest = {
        headers: {
          authorization: 'Bearer invalid-token',
        },
      };

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const middleware = auth(false);
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });
  });
});
