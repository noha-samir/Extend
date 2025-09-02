import * as Joi from 'joi';

// Common validation constants
const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_SLUG_LENGTH = 50;
const MAX_ICON_LENGTH = 100;
const MAX_SORT_ORDER = 9999;

// Validation schemas for listing with pagination, sorting, and filtering
export const listCategoriesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string()
    .valid(
      'id',
      'name',
      'slug',
      'isActive',
      'sortOrder',
      'createdAt',
      'updatedAt'
    )
    .default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  // Filter fields
  name: Joi.string().min(1).max(100).optional(),
  slug: Joi.string().min(1).max(100).optional(),
  isActive: Joi.boolean().optional(),
  parentId: Joi.string().uuid().optional(),
  // Search query
  q: Joi.string().min(1).max(100).optional(),
  // Date range filtering
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
})
  .prefs({ convert: true })
  .rename('search', 'q', {
    ignoreUndefined: true,
    multiple: false,
    override: true,
  });

// Admin validation schemas
export const createCategorySchema = Joi.object({
  name: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().required(),
  description: Joi.string()
    .min(1)
    .max(MAX_DESCRIPTION_LENGTH)
    .trim()
    .optional(),
  slug: Joi.string()
    .min(1)
    .max(MAX_SLUG_LENGTH)
    .pattern(/^[a-z0-9-]+$/)
    .lowercase()
    .optional(),
  icon: Joi.string().max(MAX_ICON_LENGTH).optional(),
  isActive: Joi.boolean().default(true),
  sortOrder: Joi.number().integer().min(0).max(MAX_SORT_ORDER).default(0),
  parentId: Joi.string().uuid().optional(),
  metaTitle: Joi.string().max(60).optional(),
  metaDescription: Joi.string().max(160).optional(),
  imageUrl: Joi.string().uri().max(500).optional(),
}).strict();

export const updateCategorySchema = Joi.object({
  name: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  description: Joi.string()
    .min(1)
    .max(MAX_DESCRIPTION_LENGTH)
    .trim()
    .optional(),
  slug: Joi.string()
    .min(1)
    .max(MAX_SLUG_LENGTH)
    .pattern(/^[a-z0-9-]+$/)
    .lowercase()
    .optional(),
  icon: Joi.string().max(MAX_ICON_LENGTH).optional(),
  isActive: Joi.boolean().optional(),
  sortOrder: Joi.number().integer().min(0).max(MAX_SORT_ORDER).optional(),
  parentId: Joi.string().uuid().optional(),
  metaTitle: Joi.string().max(60).optional(),
  metaDescription: Joi.string().max(160).optional(),
  imageUrl: Joi.string().uri().max(500).optional(),
}).strict();

// Parameter validation schemas
export const categoryIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
}).strict();

export const categorySlugParamSchema = Joi.object({
  slug: Joi.string()
    .min(1)
    .max(MAX_SLUG_LENGTH)
    .pattern(/^[a-z0-9-]+$/)
    .required(),
}).strict();

// Type definitions
export type CreateCategoryInput = {
  name: string;
  description?: string;
  slug?: string;
  icon?: string;
  isActive?: boolean;
  sortOrder?: number;
  parentId?: string;
  metaTitle?: string;
  metaDescription?: string;
  imageUrl?: string;
};

export type UpdateCategoryInput = {
  name?: string;
  description?: string;
  slug?: string;
  icon?: string;
  isActive?: boolean;
  sortOrder?: number;
  parentId?: string;
  metaTitle?: string;
  metaDescription?: string;
  imageUrl?: string;
};

export type ListCategoriesQuery = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  name?: string;
  slug?: string;
  isActive?: boolean;
  parentId?: string;
  q?: string;
  startDate?: string;
  endDate?: string;
};

// Export constants for use in other modules
export const CATEGORY_VALIDATION = {
  MAX_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_SLUG_LENGTH,
  MAX_ICON_LENGTH,
  MAX_SORT_ORDER,
};
