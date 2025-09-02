import { FindOptions, Op, WhereOptions } from 'sequelize';
import { EnhancedPagination } from '../middleware/enhanced-pagination';

export interface QueryOptions {
  where: WhereOptions;
  order: [string, 'ASC' | 'DESC'][];
  limit: number;
  offset: number;
}

export function buildEnhancedListOptions(
  enhancedPagination: EnhancedPagination,
  allowedFilters: string[] = [],
  searchFields: string[] = []
): QueryOptions {
  const { sortBy, sortOrder, filters, limit, offset } = enhancedPagination;

  // Build where clause
  const where: WhereOptions = {};

  // Apply filters - if allowedFilters is empty, apply all filters; otherwise, only apply allowed ones
  if (filters) {
    if (allowedFilters.length === 0) {
      // Apply all filters except 'q' (search query)
      Object.keys(filters).forEach(filterKey => {
        if (filterKey !== 'q' && filters[filterKey] !== undefined) {
          where[filterKey] = filters[filterKey];
        }
      });
    } else {
      // Apply only allowed filters
      allowedFilters.forEach(filterKey => {
        if (filters[filterKey] !== undefined) {
          where[filterKey] = filters[filterKey];
        }
      });
    }
  }

  // Apply search across multiple fields if search query is provided
  if (filters && filters.q && searchFields.length > 0) {
    const searchConditions = searchFields.map(field => ({
      [field]: { [Op.iLike]: `%${filters.q}%` },
    }));

    // Add search conditions at the same level as filters
    (where as any)[Op.or] = searchConditions;
  }

  // Build order clause
  const order: [string, 'ASC' | 'DESC'][] = [
    [sortBy, sortOrder.toUpperCase() as 'ASC' | 'DESC'],
  ];

  return {
    where,
    order,
    limit,
    offset,
  };
}

export function buildPaginationResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
) {
  return {
    data,
    pagination: {
      total,
      totalPages: Math.ceil(total / limit),
      page,
      limit,
    },
  };
}
