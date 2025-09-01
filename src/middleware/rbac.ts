import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';

export function requireRole(role: 'admin' | 'client') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(StatusCodes.FORBIDDEN).json({ message: 'Forbidden' });
    }
    return next();
  };
}

export function requireAnyRole(roles: ('admin' | 'client')[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(StatusCodes.FORBIDDEN).json({ message: 'Forbidden' });
    }
    return next();
  };
}
