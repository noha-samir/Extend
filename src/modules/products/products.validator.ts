import * as Joi from 'joi';

// Admin validation schemas
export const createProductSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  description: Joi.string().min(1).required(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).default(0),
  imageUrl: Joi.string().uri().optional(),
  category: Joi.string().min(1).max(100).optional(),
  isActive: Joi.boolean().default(true),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  description: Joi.string().min(1).optional(),
  price: Joi.number().positive().optional(),
  stock: Joi.number().integer().min(0).optional(),
  imageUrl: Joi.string().uri().optional(),
  category: Joi.string().min(1).max(100).optional(),
  isActive: Joi.boolean().optional(),
});

export type CreateProductInput = {
  name: string;
  description: string;
  price: number;
  stock?: number;
  imageUrl?: string;
  category?: string;
  isActive?: boolean;
};

export type UpdateProductInput = {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  imageUrl?: string;
  category?: string;
  isActive?: boolean;
};
