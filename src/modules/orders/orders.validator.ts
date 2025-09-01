import * as Joi from 'joi';

// Client validation schemas
export const createOrderClientSchema = Joi.object({
  total: Joi.number().positive().required(),
  currency: Joi.string().min(1).max(8).default('USD'),
});

export const updateOrderClientSchema = Joi.object({
  total: Joi.number().positive().optional(),
  currency: Joi.string().min(1).max(8).optional(),
});

// Admin validation schemas
export const createOrderAdminSchema = Joi.object({
  userId: Joi.string().uuid().required(),
  number: Joi.string().min(1).max(32).required(),
  total: Joi.number().positive().required(),
  currency: Joi.string().min(1).max(8).default('USD'),
  status: Joi.string()
    .valid('draft', 'pending', 'paid', 'cancelled')
    .default('draft'),
});

export const updateOrderAdminSchema = Joi.object({
  userId: Joi.string().uuid().optional(),
  number: Joi.string().min(1).max(32).optional(),
  total: Joi.number().positive().optional(),
  currency: Joi.string().min(1).max(8).optional(),
  status: Joi.string()
    .valid('draft', 'pending', 'paid', 'cancelled')
    .optional(),
});

export type CreateOrderClientInput = {
  total: number;
  currency?: string;
};

export type UpdateOrderClientInput = {
  total?: number;
  currency?: string;
};

export type CreateOrderAdminInput = {
  userId: string;
  number: string;
  total: number;
  currency?: string;
  status?: 'draft' | 'pending' | 'paid' | 'cancelled';
};

export type UpdateOrderAdminInput = {
  userId?: string;
  number?: string;
  total?: number;
  currency?: string;
  status?: 'draft' | 'pending' | 'paid' | 'cancelled';
};
