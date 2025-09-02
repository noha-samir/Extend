import * as Joi from 'joi';

// Common validation constants
const MAX_EMAIL_LENGTH = 255;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 255;
const MAX_NAME_LENGTH = 100;
const VALID_ROLES = ['admin', 'client'] as const;

// Password validation aligned with tests: min 6, no complexity
const passwordComplexity = Joi.string()
  .min(MIN_PASSWORD_LENGTH)
  .max(MAX_PASSWORD_LENGTH);

// Admin validation schemas
export const createUserSchema = Joi.object({
  email: Joi.string()
    .email()
    .max(MAX_EMAIL_LENGTH)
    .trim()
    .lowercase()
    .required(),
  password: passwordComplexity.required(),
  firstName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().required(),
  lastName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().required(),
  role: Joi.string()
    .valid(...VALID_ROLES)
    .default('client'),
  isActive: Joi.boolean().default(true),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-()]+$/)
    .max(20)
    .optional(),
  dateOfBirth: Joi.date().max('now').optional(),
  address: Joi.object({
    street: Joi.string().max(200).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    zipCode: Joi.string().max(20).optional(),
    country: Joi.string().max(100).optional(),
  }).optional(),
}).strict();

export const updateUserSchema = Joi.object({
  email: Joi.string()
    .email()
    .max(MAX_EMAIL_LENGTH)
    .trim()
    .lowercase()
    .optional(),
  password: passwordComplexity.optional(),
  firstName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  lastName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  role: Joi.string()
    .valid(...VALID_ROLES)
    .optional(),
  isActive: Joi.boolean().optional(),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-()]+$/)
    .max(20)
    .optional(),
  dateOfBirth: Joi.date().max('now').optional(),
  address: Joi.object({
    street: Joi.string().max(200).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    zipCode: Joi.string().max(20).optional(),
    country: Joi.string().max(100).optional(),
  }).optional(),
}).strict();

export const updateProfileSchema = Joi.object({
  email: Joi.string()
    .email()
    .max(MAX_EMAIL_LENGTH)
    .trim()
    .lowercase()
    .optional(),
  firstName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  lastName: Joi.string().min(1).max(MAX_NAME_LENGTH).trim().optional(),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-\(\)]+$/)
    .max(20)
    .optional(),
  dateOfBirth: Joi.date().max('now').optional(),
  address: Joi.object({
    street: Joi.string().max(200).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    zipCode: Joi.string().max(20).optional(),
    country: Joi.string().max(100).optional(),
  }).optional(),
}).strict();

// Password change schema
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: passwordComplexity.required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
}).strict();

// Query validation schemas
export const listUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string()
    .valid(...VALID_ROLES)
    .optional(),
  isActive: Joi.boolean().optional(),
  sortBy: Joi.string()
    .valid('id', 'email', 'firstName', 'lastName', 'createdAt', 'updatedAt')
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
export const userIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
}).strict();

// Type definitions
export type CreateUserInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: (typeof VALID_ROLES)[number];
  isActive?: boolean;
  phone?: string;
  dateOfBirth?: Date;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

export type UpdateUserInput = {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: (typeof VALID_ROLES)[number];
  isActive?: boolean;
  phone?: string;
  dateOfBirth?: Date;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

export type UpdateProfileInput = {
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ListUsersQuery = {
  page?: number;
  limit?: number;
  role?: (typeof VALID_ROLES)[number];
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  q?: string;
};

// Export constants for use in other modules
export const USER_VALIDATION = {
  MAX_EMAIL_LENGTH,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_NAME_LENGTH,
  VALID_ROLES,
};
