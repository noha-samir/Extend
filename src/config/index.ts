import dotenv from 'dotenv';

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000'),
  jwt: {
    secret:
      process.env.JWT_SECRET ||
      'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || 24 * 60 * 60,
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  api: {
    prefix: process.env.API_PREFIX || '/api/v1',
  },
  swagger: {
    title: process.env.SWAGGER_TITLE || 'E-commerce API',
    description:
      process.env.SWAGGER_DESCRIPTION ||
      'E-commerce API with Node.js, TypeScript, and Sequelize ORM',
    version: process.env.SWAGGER_VERSION || '1.0.0',
  },
};
