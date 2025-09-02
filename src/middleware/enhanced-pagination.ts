import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from '../constants/messages';

export interface EnhancedPagination {
  page: number;
  limit: number;
  offset: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filters: Record<string, any>;
}

// eslint-disable-next-line @typescript-eslint/no-namespace
declare global {
  namespace Express {
    interface Request {
      enhancedPagination?: EnhancedPagination;
    }
  }
}

export function enhancedPaginationMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    // Pagination
    const pageParam = req.query.page ?? '1';
    const limitParam = req.query.limit ?? '10';

    const page = Math.max(parseInt(String(pageParam), 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(String(limitParam), 10) || 10, 1),
      100
    );

    // Sorting
    const sortBy = String(req.query.sortBy ?? 'createdAt');
    let sortOrder = String(req.query.sortOrder ?? 'desc').toLowerCase();

    // Ensure sortOrder is valid, default to 'desc' if invalid
    if (!['asc', 'desc'].includes(sortOrder)) {
      sortOrder = 'desc';
    }

    // Filters - extract all query params except pagination and sorting
    const filterKeys = Object.keys(req.query).filter(
      key => !['page', 'limit', 'sortBy', 'sortOrder'].includes(key)
    );

    const filters: Record<string, any> = {};
    filterKeys.forEach(key => {
      const value = req.query[key];
      if (value !== undefined && value !== '' && String(value).trim() !== '') {
        filters[key] = value;
      }
    });

    req.enhancedPagination = {
      page,
      limit,
      offset: (page - 1) * limit,
      sortBy,
      sortOrder: sortOrder as 'asc' | 'desc',
      filters,
    };

    next();
  } catch (error) {
    console.error('Enhanced pagination middleware error:', error);
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.VALIDATION_ERROR,
      error: 'Invalid pagination parameters',
    });
    return;
  }
}
