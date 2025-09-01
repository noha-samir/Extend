import { Request, Response, NextFunction } from 'express';

export interface Pagination {
  page: number;
  limit: number;
  offset: number;
  sort?: string | undefined; // e.g. "createdAt:desc,name:asc"
}

declare global {
  namespace Express {
    interface Request {
      pagination?: Pagination;
    }
  }
}

export function paginationMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const page = Math.max(parseInt(String(req.query.page ?? '1'), 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(String(req.query.limit ?? '10'), 10) || 10, 1),
    100
  );
  const sort = typeof req.query.sort === 'string' ? req.query.sort : undefined;

  req.pagination = { page, limit, offset: (page - 1) * limit, sort };
  next();
}
