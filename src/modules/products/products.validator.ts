import * as Joi from 'joi';

export const createProductSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  description: Joi.string().min(1).max(1000).required(),
  price: Joi.number().positive().precision(2).required(),
  stock: Joi.number().integer().min(0).default(0),
  categoryId: Joi.string().uuid().optional(),
  imageUrl: Joi.string().uri().optional(),
  isActive: Joi.boolean().default(true),
}).strict();

export const updateProductSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  description: Joi.string().min(1).max(1000).optional(),
  price: Joi.number().positive().precision(2).optional(),
  stock: Joi.number().integer().min(0).optional(),
  categoryId: Joi.string().uuid().optional(),
  imageUrl: Joi.string().uri().optional(),
  isActive: Joi.boolean().optional(),
}).strict();

export type CreateProductInput = {
  name: string;
  description: string;
  price: number;
  stock?: number;
  categoryId?: string;
  imageUrl?: string;
  isActive?: boolean;
};

export type UpdateProductInput = {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
  imageUrl?: string;
  isActive?: boolean;
};
