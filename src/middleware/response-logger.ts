import { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger';

export function responseLogger(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const startTimeMs = Date.now();

  res.on('finish', () => {
    const statusCode = res.statusCode;
    const durationMs = Date.now() - startTimeMs;
    const standardizedBody = (res as any).locals?.standardizedBody;
    const validationErrors = (res as any).locals?.validationErrors;

    if (statusCode >= 500) {
      logger.error('HTTP 5xx response', {
        method: req.method,
        url: req.originalUrl,
        statusCode,
        durationMs,
        ip: req.ip,
        message: standardizedBody?.message,
        details:
          standardizedBody?.data ??
          (validationErrors ? { errors: validationErrors } : undefined),
      });
    } else if (statusCode >= 400) {
      logger.warn('HTTP 4xx response', {
        method: req.method,
        url: req.originalUrl,
        statusCode,
        durationMs,
        ip: req.ip,
        message: standardizedBody?.message,
        details:
          standardizedBody?.data ??
          (validationErrors ? { errors: validationErrors } : undefined),
      });
    }
  });

  next();
}
