import { Category } from '../../database/models/Category';

export interface FormattedCategory {
  id: string;
  name: string;
  description?: string;
  slug?: string;
  icon?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  _count?: {
    products: number;
  };
}

export interface FormattedCategoryList {
  data: FormattedCategory[];
  pagination: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
}

export function formatCategory(category: any): FormattedCategory {
  const createdAt =
    category.createdAt instanceof Date
      ? category.createdAt.toISOString()
      : category.createdAt;

  const updatedAt =
    category.updatedAt instanceof Date
      ? category.updatedAt.toISOString()
      : category.updatedAt;

  const deletedAt =
    category.deletedAt instanceof Date
      ? category.deletedAt.toISOString()
      : category.deletedAt;

  return {
    id: category.id,
    name: category.name,
    description:
      category.description !== undefined ? category.description : undefined,
    slug: category.slug !== undefined ? category.slug : undefined,
    icon: category.icon !== undefined ? category.icon : undefined,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    createdAt,
    updatedAt,
    deletedAt,
    ...(() => {
      if (!category.getDataValue) return {};
      const c = category.getDataValue('_count');
      if (!c && c !== 0) return {};
      if (typeof c === 'number') {
        return { _count: { products: c } };
      }
      if (typeof c === 'object' && c !== null) {
        const products = (c as any).products ?? 0;
        return { _count: { products } };
      }
      return {};
    })(),
  };
}

export function formatCategoryList(
  categories: Category[]
): FormattedCategory[] {
  return categories.map(formatCategory);
}

export function formatCategoryListWithPagination(
  categories: Category[],
  total: number,
  page: number,
  limit: number
): FormattedCategoryList {
  return {
    data: formatCategoryList(categories),
    pagination: {
      total,
      totalPages: Math.ceil(total / limit),
      page,
      limit,
    },
  };
}

// Legacy function names for backward compatibility with tests
export function formatCategoryForResponse(category: any): FormattedCategory {
  return formatCategory(category);
}

export function formatCategoriesListForResponse(
  categories: any[]
): FormattedCategory[] {
  return formatCategoryList(categories);
}
