import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email must be a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'string.max': 'Password must be less than or equal to 100 characters long',
    'any.required': 'Password is required',
  }),
});

export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).required().messages({
    'string.min': 'Username must be at least 3 characters long',
    'string.max': 'Username must be less than or equal to 50 characters long',
    'any.required': 'Username is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email must be a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'string.max': 'Password must be less than or equal to 100 characters long',
    'any.required': 'Password is required',
  }),
  firstName: Joi.string().max(50).default('').messages({
    'string.max': 'First name must be less than or equal to 50 characters long',
  }),
  lastName: Joi.string().max(50).default('').messages({
    'string.max': 'Last name must be less than or equal to 50 characters long',
  }),
  role: Joi.string()
    .valid('user', 'admin', 'moderator')
    .default('user')
    .messages({
      'any.only': 'Role must be one of [user, admin, moderator]',
    }),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().min(10).max(1000).required().messages({
    'string.min': 'Refresh token must be at least 10 characters long',
    'string.max':
      'Refresh token must be less than or equal to 1000 characters long',
    'any.required': 'Refresh token is required',
  }),
});
