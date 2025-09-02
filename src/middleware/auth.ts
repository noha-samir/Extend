import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../constants/messages';

// eslint-disable-next-line @typescript-eslint/no-namespace
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'admin' | 'client' };
    }
  }
}

interface JWTPayload {
  sub: string;
  role: 'admin' | 'client';
  exp: number;
  iat: number;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;

    if (!header) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Missing Authorization header',
      });
    }

    // Check if header starts with Bearer (case insensitive)
    if (!/^Bearer\s+/i.test(header)) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token',
      });
    }

    const token = header.replace(/^Bearer\s+/i, '').trim();

    if (!token) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token format',
      });
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;

      // Check if token is expired
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED,
          error: 'Token expired',
        });
      }

      // Attach user info to request
      req.user = {
        id: payload.sub,
        role: payload.role,
      };

      return next();
    } catch (jwtError) {
      // Handle specific JWT errors
      if (jwtError instanceof jwt.TokenExpiredError) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED,
          error: 'Token expired',
        });
      }

      if (jwtError instanceof jwt.JsonWebTokenError) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED,
          error: 'Invalid token',
        });
      }

      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'Invalid token',
      });
    }
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.SERVER_ERROR,
      error: 'Authentication error',
    });
  }
}

// Keep the existing auth function for backward compatibility
export function auth(required = true) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (required) {
      return authenticate(req, res, next);
    }

    const header = req.headers.authorization;
    if (!header) {
      return next();
    }

    const token = header.replace(/^Bearer\s+/i, '');
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
      req.user = { id: payload.sub, role: payload.role };
      return next();
    } catch {
      return next();
    }
  };
}
