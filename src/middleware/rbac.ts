import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../constants/messages';

export function authorize(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
        error: 'User not authenticated',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: MESSAGES.FORBIDDEN,
        error: `Access denied. Required roles: ${roles.join(', ')}`,
      });
    }

    return next();
  };
}

// Keep existing functions for backward compatibility
export function requireRole(role: 'admin' | 'client') {
  return authorize([role]);
}

export function requireAnyRole(roles: ('admin' | 'client')[]) {
  return authorize(roles);
}
