import { Request, Response, NextFunction } from 'express';
import { auth } from '../../../middleware/auth';

// Mock jwt
jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
}));

import jwt from 'jsonwebtoken';

describe('Auth Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
    mockNext = jest.fn();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  it('should authenticate valid JWT token', () => {
    const mockToken = 'valid.jwt.token';
    const mockDecoded = { sub: 'user-id', role: 'admin' };

    mockRequest = {
      headers: {
        authorization: `Bearer ${mockToken}`,
      },
    };

    (jwt.verify as jest.Mock).mockReturnValue(mockDecoded);

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(jwt.verify).toHaveBeenCalledWith(mockToken, process.env.JWT_SECRET);
    expect(mockRequest.user).toEqual({ id: 'user-id', role: 'admin' });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should return 401 when no authorization header', () => {
    mockRequest = {
      headers: {},
    };

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Missing Authorization',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 when authorization header is not Bearer', () => {
    mockRequest = {
      headers: {
        authorization: 'Basic dXNlcjpwYXNz',
      },
    };

    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Invalid token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 when token is invalid', () => {
    const mockToken = 'invalid.jwt.token';

    mockRequest = {
      headers: {
        authorization: `Bearer ${mockToken}`,
      },
    };

    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Invalid token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should allow optional authentication when required is false', () => {
    mockRequest = {
      headers: {},
    };

    const authMiddleware = auth(false);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockRequest.user).toBeUndefined();
    expect(mockNext).toHaveBeenCalled();
  });

  it('should authenticate when optional and token is provided', () => {
    const mockToken = 'valid.jwt.token';
    const mockDecoded = { sub: 'user-id', role: 'client' };

    mockRequest = {
      headers: {
        authorization: `Bearer ${mockToken}`,
      },
    };

    (jwt.verify as jest.Mock).mockReturnValue(mockDecoded);

    const authMiddleware = auth(false);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(jwt.verify).toHaveBeenCalledWith(mockToken, process.env.JWT_SECRET);
    expect(mockRequest.user).toEqual({ id: 'user-id', role: 'client' });
    expect(mockNext).toHaveBeenCalled();
  });

  it('should handle malformed authorization header', () => {
    mockRequest = {
      headers: {
        authorization: 'Bearer',
      },
    };

    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Invalid token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should handle empty token', () => {
    mockRequest = {
      headers: {
        authorization: 'Bearer ',
      },
    };

    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const authMiddleware = auth(true);
    authMiddleware(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      message: 'Invalid token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });
});
