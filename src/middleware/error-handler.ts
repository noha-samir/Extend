import { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger';
import { config } from '../config';
import { AppError } from '../utils/app-error';

type GenericError = Error & {
  statusCode?: number;
  code?: string | number;
  errors?: any[];
  original?: any;
  parent?: any;
  fields?: Record<string, any>;
};

function buildErrorPayload(err: GenericError) {
  const isSequelizeUnique = err.name === 'SequelizeUniqueConstraintError';
  const isSequelizeValidation = err.name === 'SequelizeValidationError';
  const isSequelizeForeignKey =
    err.name === 'SequelizeForeignKeyConstraintError';

  if (isSequelizeUnique) {
    const items = Array.isArray(err.errors) ? err.errors : [];
    const errors = items.map((e: any) => ({
      field: e?.path,
      message: e?.message || 'Duplicate value',
      type: e?.type || 'unique violation',
      value: e?.value,
    }));
    return {
      status: 409,
      message: 'Conflict',
      details: { errors, code: err.code, fields: err.fields },
    };
  }

  if (isSequelizeValidation) {
    const items = Array.isArray(err.errors) ? err.errors : [];
    const errors = items.map((e: any) => ({
      field: e?.path,
      message: e?.message || 'Invalid value',
      type: e?.type || 'validation',
      value: e?.value,
    }));
    return {
      status: 400,
      message: 'Invalid request data.',
      details: { errors },
    };
  }

  if (isSequelizeForeignKey) {
    return {
      status: 409,
      message: 'Foreign key constraint fails',
      details: {
        code: (err.parent && err.parent.code) || err.code,
        sqlMessage: err.parent?.sqlMessage,
      },
    };
  }

  // AppError or any error carrying statusCode
  if (
    err instanceof AppError ||
    (typeof err.statusCode === 'number' && err.statusCode >= 400)
  ) {
    return {
      status: err.statusCode as number,
      message: err.message || 'Request failed',
      details: {},
    };
  }

  // Fallback to 500
  return {
    status: 500,
    message: 'Internal server error',
    details: {},
  };
}

export function errorHandler(
  err: GenericError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const { status, message, details } = buildErrorPayload(err);

  // Log error with context
  logger.error('Unhandled request error', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    statusCode: status,
    message: err.message || message,
    name: err.name,
    code: err.code,
  });

  const data: any = { ...details };
  const isProd = config.nodeEnv === 'production';
  if (!isProd) {
    // Attach comprehensive debugging info in non-production
    data.error = {
      name: err.name,
      message: err.message,
      code: err.code,
      statusCode: err.statusCode,
      stack: err.stack,
    };
    if (Array.isArray((err as any).errors)) {
      data.errorItems = (err as any).errors.map((e: any) => ({
        message: e?.message,
        path: e?.path,
        type: e?.type,
        value: e?.value,
        validatorKey: e?.validatorKey,
      }));
    }
    if (err.parent || err.original) {
      const p: any = err.parent || err.original;
      data.db = {
        code: p?.code,
        errno: p?.errno,
        sqlState: p?.sqlState,
        sqlMessage: p?.sqlMessage,
        sql: p?.sql,
        parameters: p?.parameters,
      };
    }
  }

  // Send already-standard response so standardResponseMiddleware will not re-wrap
  res.status(status).json({
    success: false,
    message,
    data,
  });
}
