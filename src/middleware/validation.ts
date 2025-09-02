import { Request, Response, NextFunction } from 'express';
import { MESSAGES } from '../constants/messages';
import { Schema } from 'joi';
import { StatusCodes } from 'http-status-codes';

export interface ValidatedRequest extends Request {
  validatedBody?: any;
  validatedQuery?: any;
  validatedParams?: any;
}

/**
 * Middleware to validate request body using Joi schema
 */
export const validateBody = (schema: Schema) => {
  return (req: ValidatedRequest, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: false,
      allowUnknown: false,
      convert: true,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value,
      }));

      try {
        (res as any).locals = (res as any).locals || {};
        (res as any).locals.validationErrors = errorDetails;
      } catch {}

      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        data: { errors: errorDetails },
      });
      return;
    }

    req.validatedBody = value;
    // Also reflect sanitized values back into req.body for handlers/tests that read req.body
    (req as any).body = value;
    return next();
  };
};

/**
 * Middleware to validate request query parameters using Joi schema
 */
export const validateQuery = (schema: Schema) => {
  return (req: ValidatedRequest, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: false,
      allowUnknown: false,
      convert: true,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value,
      }));

      try {
        (res as any).locals = (res as any).locals || {};
        (res as any).locals.validationErrors = errorDetails;
      } catch {}

      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        data: { errors: errorDetails },
      });
      return;
    }

    req.validatedQuery = value;
    // Reflect sanitized values back into req.query for handlers/tests
    (req as any).query = value;
    return next();
  };
};

/**
 * Middleware to validate request path parameters using Joi schema
 */
export const validateParams = (schema: Schema) => {
  return (req: ValidatedRequest, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: false,
      allowUnknown: false,
      convert: true,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value,
      }));

      try {
        (res as any).locals = (res as any).locals || {};
        (res as any).locals.validationErrors = errorDetails;
      } catch {}

      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        data: { errors: errorDetails },
      });
      return;
    }

    req.validatedParams = value;
    // Reflect sanitized values back into req.params for handlers/tests
    (req as any).params = value;
    return next();
  };
};

/**
 * Generic validation middleware that can validate multiple parts of the request
 */
export const validateRequest = (options: {
  body?: Schema;
  query?: Schema;
  params?: Schema;
}) => {
  return (req: ValidatedRequest, res: Response, next: NextFunction) => {
    const errors: any[] = [];

    // Validate body
    if (options.body) {
      const { error, value } = options.body.validate(req.body, {
        abortEarly: false,
        stripUnknown: false,
        allowUnknown: false,
        convert: true,
      });

      if (error) {
        errors.push(
          ...error.details.map(detail => ({
            field: `body.${detail.path.join('.')}`,
            message: detail.message,
            value: detail.context?.value,
          }))
        );
      } else {
        req.validatedBody = value;
        (req as any).body = value;
      }
    }

    // Validate query
    if (options.query) {
      const { error, value } = options.query.validate(req.query, {
        abortEarly: false,
        stripUnknown: false,
        allowUnknown: false,
        convert: true,
      });

      if (error) {
        errors.push(
          ...error.details.map(detail => ({
            field: `query.${detail.path.join('.')}`,
            message: detail.message,
            value: detail.context?.value,
          }))
        );
      } else {
        req.validatedQuery = value;
        (req as any).query = value;
      }
    }

    // Validate params
    if (options.params) {
      const { error, value } = options.params.validate(req.params, {
        abortEarly: false,
        stripUnknown: false,
        allowUnknown: false,
        convert: true,
      });

      if (error) {
        errors.push(
          ...error.details.map(detail => ({
            field: `params.${detail.path.join('.')}`,
            message: detail.message,
            value: detail.context?.value,
          }))
        );
      } else {
        req.validatedParams = value;
        (req as any).params = value;
      }
    }

    if (errors.length > 0) {
      try {
        (res as any).locals = (res as any).locals || {};
        (res as any).locals.validationErrors = errors;
      } catch {}

      res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        data: { errors },
      });
      return;
    }

    return next();
  };
};

/**
 * Helper function to create common validation schemas
 */
export const commonValidations = {
  uuid: () => `#/components/schemas/UUID`,
  pagination: {
    page: 'integer',
    limit: 'integer',
    sortBy: 'string',
    sortOrder: 'string',
  },
  status: (validStatuses: string[]) => ({
    type: 'string',
    enum: validStatuses,
  }),
};
