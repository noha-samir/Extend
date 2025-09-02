import * as Joi from 'joi';

// Common validation constants
const MAX_NAME_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_IMAGE_URL_LENGTH = 500;
const MAX_PRICE_PRECISION = 2;
const MAX_STOCK_QUANTITY = 1000000;

export const createProductSchema = Joi.object({
  name: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().required(),
  description: Joi.string()
    .min(1)
    .max(MAX_DESCRIPTION_LENGTH)
    .trim()
    .required(),
  price: Joi.number()
    .positive()
    .precision(MAX_PRICE_PRECISION)
    .max(999999.99)
    .required(),
  stock: Joi.number().integer().min(0).max(MAX_STOCK_QUANTITY).default(0),
  categoryId: Joi.string().uuid().optional(),
  imageUrl: Joi.string().uri().max(MAX_IMAGE_URL_LENGTH).optional(),
  isActive: Joi.boolean().default(true),
  sku: Joi.string()
    .min(1)
    .max(100)
    .pattern(/^[A-Z0-9-]+$/)
    .optional(),
  weight: Joi.number().positive().precision(2).max(999.99).optional(),
  dimensions: Joi.object({
    length: Joi.number().positive().precision(2).max(999.99).optional(),
    width: Joi.number().positive().precision(2).max(999.99).optional(),
    height: Joi.number().positive().precision(2).max(999.99).optional(),
  }).optional(),
}).strict();

export const updateProductSchema = Joi.object({
  name: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  description: Joi.string()
    .min(1)
    .max(MAX_DESCRIPTION_LENGTH)
    .trim()
    .optional(),
  price: Joi.number()
    .positive()
    .precision(MAX_PRICE_PRECISION)
    .max(999999.99)
    .optional(),
  stock: Joi.number().integer().min(0).max(MAX_STOCK_QUANTITY).optional(),
  categoryId: Joi.string().uuid().optional(),
  imageUrl: Joi.string().uri().max(MAX_IMAGE_URL_LENGTH).optional(),
  isActive: Joi.boolean().optional(),
  sku: Joi.string()
    .min(1)
    .max(100)
    .pattern(/^[A-Z0-9-]+$/)
    .optional(),
  weight: Joi.number().positive().precision(2).max(999.99).optional(),
  dimensions: Joi.object({
    length: Joi.number().positive().precision(2).max(999.99).optional(),
    width: Joi.number().positive().precision(2).max(999.99).optional(),
    height: Joi.number().positive().precision(2).max(999.99).optional(),
  }).optional(),
}).strict();

// Query validation schemas
export const listProductsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  categoryId: Joi.string().uuid().optional(),
  minPrice: Joi.number().positive().precision(MAX_PRICE_PRECISION).optional(),
  maxPrice: Joi.number()
    .positive()
    .precision(MAX_PRICE_PRECISION)
    .min(Joi.ref('minPrice'))
    .optional(),
  inStock: Joi.boolean().optional(),
  isActive: Joi.boolean().optional(),
  sortBy: Joi.string()
    .valid('id', 'name', 'price', 'stock', 'createdAt', 'updatedAt')
    .default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  q: Joi.string().min(1).max(100).optional(), // Search query
})
  .prefs({ convert: true })
  .rename('search', 'q', {
    ignoreUndefined: true,
    multiple: false,
    override: true,
  });

// Parameter validation schemas
export const productIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
}).strict();

export const categoryIdParamSchema = Joi.object({
  categoryId: Joi.string().uuid().required(),
}).strict();

// Type definitions
export type CreateProductInput = {
  name: string;
  description: string;
  price: number;
  stock?: number;
  categoryId?: string;
  imageUrl?: string;
  isActive?: boolean;
  sku?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
};

export type UpdateProductInput = {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
  imageUrl?: string;
  isActive?: boolean;
  sku?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
};

export type ListProductsQuery = {
  page?: number;
  limit?: number;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  q?: string;
};

// Export constants for use in other modules
export const PRODUCT_VALIDATION = {
  MAX_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_IMAGE_URL_LENGTH,
  MAX_PRICE_PRECISION,
  MAX_STOCK_QUANTITY,
};
