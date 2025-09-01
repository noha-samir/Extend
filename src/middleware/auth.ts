import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: 'admin' | 'client' };
    }
  }
}

export function auth(required = true) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header)
      return required
        ? res
            .status(StatusCodes.UNAUTHORIZED)
            .json({ message: 'Missing Authorization' })
        : next();
    const token = header.replace(/^Bearer\s+/i, '');
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!);
      // @ts-ignore
      req.user = { id: payload.sub, role: payload.role };
      return next();
    } catch {
      return res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: 'Invalid token' });
    }
  };
}
