import * as Joi from 'joi';

// Order validation schemas
export const createOrderSchema = Joi.object({
  currency: Joi.string().min(1).max(3).default('USD'),
  shippingAddress: Joi.string().optional(),
  billingAddress: Joi.string().optional(),
  notes: Joi.string().optional(),
});

export const updateOrderSchema = Joi.object({
  status: Joi.string()
    .valid(
      'draft',
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    )
    .optional(),
  shippingAddress: Joi.string().optional(),
  billingAddress: Joi.string().optional(),
  notes: Joi.string().optional(),
});

export const createOrderItemSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).required(),
});

export const updateOrderItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required(),
});

// Legacy schemas for backward compatibility
export const createOrderClientSchema = Joi.object({
  totalAmount: Joi.number().positive().required(),
  currency: Joi.string().min(1).max(8).default('USD'),
});

export const updateOrderClientSchema = Joi.object({
  totalAmount: Joi.number().positive().optional(),
  currency: Joi.string().min(1).max(8).optional(),
});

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

// New type definitions
export type CreateOrderInput = {
  currency?: string;
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
};

export type UpdateOrderInput = {
  status?:
    | 'draft'
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'cancelled';
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
};

export type CreateOrderItemInput = {
  productId: string;
  quantity: number;
};

export type UpdateOrderItemInput = {
  quantity: number;
};

// Legacy types for backward compatibility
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
