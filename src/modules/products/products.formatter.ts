import { Product } from '../../database/models/Product';
import { Category } from '../../database/models/Category';

// Types for better type safety
export interface FormattedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  categoryId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  category?: FormattedCategory | null;
}

export interface FormattedCategory {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  icon: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/**
 * Formats a single product with proper type handling and edge case management
 * @param product - The raw product data from database
 * @returns Formatted product object
 */
export function formatProduct(product: Product): FormattedProduct {
  // Base product formatting
  const formattedProduct: FormattedProduct = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    stock: product.stock,
    imageUrl: product.imageUrl,
    categoryId: product.categoryId,
    isActive: product.isActive,
    createdAt: formatDate(product.createdAt) || '',
    updatedAt: formatDate(product.updatedAt) || '',
    deletedAt: formatDate(product.deletedAt),
  };

  // Handle category association
  if (product.category && typeof product.category === 'object') {
    formattedProduct.category = formatCategory(product.category);
  } else if (product.category === null) {
    formattedProduct.category = null;
  }

  return formattedProduct;
}

/**
 * Formats a list of products
 * @param products - Array of raw product data
 * @returns Array of formatted products
 */
export function formatProductList(products: Product[]): FormattedProduct[] {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.map(formatProduct);
}

/**
 * Formats a single category
 * @param category - The raw category data
 * @returns Formatted category object
 */
function formatCategory(category: Category): FormattedCategory {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    slug: category.slug,
    icon: category.icon,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    createdAt: formatDate(category.createdAt) || '',
    updatedAt: formatDate(category.updatedAt) || '',
    deletedAt: formatDate(category.deletedAt),
  };
}

/**
 * Safely formats a date to ISO string or returns null
 * @param date - Date to format
 * @returns ISO string or null
 */
function formatDate(date: Date | null | undefined): string | null {
  if (!date) return null;

  try {
    return date.toISOString();
  } catch (error) {
    return null;
  }
}
