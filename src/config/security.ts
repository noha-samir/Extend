import * as dotenv from 'dotenv';
import * as Joi from 'joi';
import { AppError } from '../utils/app-error';
import { MESSAGES } from '../constants/messages';

dotenv.config();

/**
 * Security configuration schema for environment validation
 */
const securityConfigSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  JWT_SECRET: Joi.string().min(32).required().messages({
    'string.min': 'JWT_SECRET must be at least 32 characters long',
    'any.required': 'JWT_SECRET is required for security',
  }),
  JWT_EXPIRES_IN: Joi.string().default('24h'),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: Joi.number().default(900000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: Joi.number().default(100),
  RATE_LIMIT_SKIP_SUCCESS_REQUESTS: Joi.boolean().default(false),

  // CORS
  CORS_ORIGIN: Joi.string().default('*'),
  CORS_CREDENTIALS: Joi.boolean().default(true),

  // Security headers
  HELMET_CSP_ENABLED: Joi.boolean().default(true),
  HELMET_HSTS_ENABLED: Joi.boolean().default(true),
  HELMET_NOSNIFF_ENABLED: Joi.boolean().default(true),

  // Logging
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug')
    .default('info'),
  LOG_REQUESTS: Joi.boolean().default(true),
  LOG_SECURITY_EVENTS: Joi.boolean().default(true),

  // Database security
  DB_SSL_ENABLED: Joi.boolean().default(false),
  DB_CONNECTION_TIMEOUT: Joi.number().default(60000),
  DB_QUERY_TIMEOUT: Joi.number().default(30000),

  // Input validation
  MAX_REQUEST_SIZE: Joi.string().default('10mb'),
  MAX_URL_LENGTH: Joi.number().default(2048),
  MAX_PARAMETER_LENGTH: Joi.number().default(1000),
});

/**
 * Validate and extract security configuration from environment
 */
const validateSecurityConfig = () => {
  const { error, value } = securityConfigSchema.validate(process.env, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errorMessages = error.details
      .map((detail: any) => detail.message)
      .join(', ');
    throw new AppError(MESSAGES.SERVER_ERROR, 500);
  }

  return value;
};

const securityEnv = validateSecurityConfig();

/**
 * Security configuration object
 */
export const securityConfig = {
  nodeEnv: securityEnv.NODE_ENV,

  jwt: {
    secret: securityEnv.JWT_SECRET,
    expiresIn: securityEnv.JWT_EXPIRES_IN,
  },

  rateLimit: {
    windowMs: securityEnv.RATE_LIMIT_WINDOW_MS,
    max: securityEnv.RATE_LIMIT_MAX_REQUESTS,
    skipSuccessfulRequests: securityEnv.RATE_LIMIT_SKIP_SUCCESS_REQUESTS,
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
      errors: {
        type: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil(securityEnv.RATE_LIMIT_WINDOW_MS / 1000),
      },
      timestamp: new Date().toISOString(),
    },
  },

  cors: {
    origin:
      securityEnv.CORS_ORIGIN === '*'
        ? true
        : securityEnv.CORS_ORIGIN.split(','),
    credentials: securityEnv.CORS_CREDENTIALS,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400, // 24 hours
  },

  helmet: {
    contentSecurityPolicy: securityEnv.HELMET_CSP_ENABLED
      ? {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"],
            frameSrc: ["'none'"],
          },
        }
      : false,

    hsts: securityEnv.HELMET_HSTS_ENABLED
      ? {
          maxAge: 31536000, // 1 year
          includeSubDomains: true,
          preload: true,
        }
      : false,

    noSniff: securityEnv.HELMET_NOSNIFF_ENABLED,
    xssFilter: true,
    referrerPolicy: { policy: 'same-origin' },
    frameguard: { action: 'deny' },
  },

  logging: {
    level: securityEnv.LOG_LEVEL,
    logRequests: securityEnv.LOG_REQUESTS,
    logSecurityEvents: securityEnv.LOG_SECURITY_EVENTS,
  },

  database: {
    sslEnabled: securityEnv.DB_SSL_ENABLED,
    connectionTimeout: securityEnv.DB_CONNECTION_TIMEOUT,
    queryTimeout: securityEnv.DB_QUERY_TIMEOUT,
  },

  validation: {
    maxRequestSize: securityEnv.MAX_REQUEST_SIZE,
    maxUrlLength: securityEnv.MAX_URL_LENGTH,
    maxParameterLength: securityEnv.MAX_PARAMETER_LENGTH,
  },

  // Security event types for logging
  securityEvents: {
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
    INVALID_INPUT: 'INVALID_INPUT',
    AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
    AUTHORIZATION_FAILED: 'AUTHORIZATION_FAILED',
    XSS_ATTEMPT: 'XSS_ATTEMPT',
    SQL_INJECTION_ATTEMPT: 'SQL_INJECTION_ATTEMPT',
    SUSPICIOUS_REQUEST: 'SUSPICIOUS_REQUEST',
  },
};

export default securityConfig;
