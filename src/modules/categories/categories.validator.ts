import * as Joi from 'joi';

// Validation schemas for listing with pagination, sorting, and filtering
export const listCategoriesSchema = Joi.object({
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
  name: Joi.string().optional(),
  slug: Joi.string().optional(),
  isActive: Joi.boolean().optional(),
  // Search query
  q: Joi.string().optional(),
});

// Admin validation schemas
export const createCategorySchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().min(1).optional(),
  slug: Joi.string().min(1).max(50).optional(),
  icon: Joi.string().max(100).optional(),
  isActive: Joi.boolean().default(true),
  sortOrder: Joi.number().integer().min(0).default(0),
}).strict();

export const updateCategorySchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  description: Joi.string().min(1).optional(),
  slug: Joi.string().min(1).max(50).optional(),
  icon: Joi.string().max(100).optional(),
  isActive: Joi.boolean().optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
}).strict();

export type CreateCategoryInput = {
  name: string;
  description?: string;
  slug?: string;
  icon?: string;
  isActive?: boolean;
  sortOrder?: number;
};

export type UpdateCategoryInput = {
  name?: string;
  description?: string;
  slug?: string;
  icon?: string;
  isActive?: boolean;
  sortOrder?: number;
};

export type ListCategoriesQuery = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  name?: string;
  slug?: string;
  isActive?: boolean;
  q?: string;
};
