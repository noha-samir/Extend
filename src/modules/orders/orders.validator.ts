import * as Joi from 'joi';

// Common validation constants
const ORDER_STATUSES = [
  'draft',
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;

const ADMIN_ORDER_STATUSES = ['draft', 'pending', 'paid', 'cancelled'] as const;

// Order validation schemas
export const createOrderSchema = Joi.object({
  currency: Joi.string().min(1).max(3).default('USD'),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
}).strict();

export const updateOrderSchema = Joi.object({
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .optional(),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
}).strict();

export const createOrderItemSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).max(1000).required(),
}).strict();

export const updateOrderItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(1000).required(),
}).strict();

// Client schemas for backward compatibility
export const createOrderClientSchema = Joi.object({
  totalAmount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().min(1).max(3).default('USD'),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
  orderItems: Joi.array().items(createOrderItemSchema).min(1).required(),
}).strict();

export const updateOrderClientSchema = Joi.object({
  totalAmount: Joi.number().positive().precision(2).optional(),
  currency: Joi.string().min(1).max(3).optional(),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
}).strict();

// Admin schemas
export const createOrderAdminSchema = Joi.object({
  userId: Joi.string().uuid().required(),
  number: Joi.string()
    .min(1)
    .max(32)
    .pattern(/^[A-Z0-9-]+$/)
    .required(),
  total: Joi.number().positive().precision(2).required(),
  currency: Joi.string().min(1).max(3).default('USD'),
  status: Joi.string()
    .valid(...ADMIN_ORDER_STATUSES)
    .default('draft'),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
  orderItems: Joi.array().items(createOrderItemSchema).min(1).required(),
}).strict();

export const updateOrderAdminSchema = Joi.object({
  userId: Joi.string().uuid().optional(),
  number: Joi.string()
    .min(1)
    .max(32)
    .pattern(/^[A-Z0-9-]+$/)
    .optional(),
  total: Joi.number().positive().precision(2).optional(),
  currency: Joi.string().min(1).max(3).optional(),
  status: Joi.string()
    .valid(...ADMIN_ORDER_STATUSES)
    .optional(),
  shippingAddress: Joi.string().max(500).optional(),
  billingAddress: Joi.string().max(500).optional(),
  notes: Joi.string().max(1000).optional(),
}).strict();

// Query validation schemas
export const listOrdersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .optional(),
  userId: Joi.string().uuid().optional(),
  sortBy: Joi.string()
    .valid('id', 'createdAt', 'updatedAt', 'totalAmount', 'status')
    .default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
})
  .prefs({ convert: true })
  .rename('search', 'q', {
    ignoreUndefined: true,
    multiple: false,
    override: true,
  });

// Parameter validation schemas
export const orderIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
}).strict();

// Type definitions
export type CreateOrderInput = {
  currency?: string;
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
};

export type UpdateOrderInput = {
  status?: (typeof ORDER_STATUSES)[number];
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
  totalAmount: number;
  currency?: string;
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
  orderItems: CreateOrderItemInput[];
};

export type UpdateOrderClientInput = {
  totalAmount?: number;
  currency?: string;
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
};

export type CreateOrderAdminInput = {
  userId: string;
  number: string;
  total: number;
  currency?: string;
  status?: (typeof ADMIN_ORDER_STATUSES)[number];
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
  orderItems: CreateOrderItemInput[];
};

export type UpdateOrderAdminInput = {
  userId?: string;
  number?: string;
  total?: number;
  currency?: string;
  status?: (typeof ADMIN_ORDER_STATUSES)[number];
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
};

export type ListOrdersQuery = {
  page?: number;
  limit?: number;
  status?: (typeof ORDER_STATUSES)[number];
  userId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  startDate?: string;
  endDate?: string;
};

// Export status constants for use in other modules
export const ORDER_STATUS = ORDER_STATUSES;
export const ADMIN_ORDER_STATUS = ADMIN_ORDER_STATUSES;
