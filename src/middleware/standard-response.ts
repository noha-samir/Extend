import { NextFunction, Request, Response } from 'express';
import { MESSAGES } from '../constants/messages';

function getDefaultMessageForStatus(statusCode: number): string {
  if (statusCode >= 200 && statusCode < 300) return 'OK';
  if (statusCode === 400) return MESSAGES.BAD_REQUEST;
  if (statusCode === 401) return MESSAGES.UNAUTHORIZED;
  if (statusCode === 403) return MESSAGES.FORBIDDEN;
  if (statusCode === 404) return MESSAGES.ROUTE_NOT_FOUND || 'Not found';
  if (statusCode === 409) return 'Conflict';
  if (statusCode === 422) return 'Unprocessable entity';
  if (statusCode >= 500)
    return MESSAGES.INTERNAL_SERVER_ERROR || 'Internal server error';
  return 'OK';
}

export function standardResponseMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const originalJson = res.json.bind(res);

  res.json = (body?: any) => {
    try {
      const alreadyStandard =
        body &&
        typeof body === 'object' &&
        'success' in body &&
        'message' in body &&
        'data' in body;

      if (alreadyStandard) {
        return originalJson(body);
      }

      const statusCode = res.statusCode || 200;
      const isSuccess = statusCode < 400;

      const message =
        (body &&
          typeof body === 'object' &&
          typeof body.message === 'string' &&
          body.message) ||
        getDefaultMessageForStatus(statusCode);

      // Build data payload. For failures, preserve any provided error details
      // by moving all non meta fields (excluding success/message) under data.
      let data: any = {};
      if (isSuccess) {
        data = body && typeof body === 'object' ? body : {};
      } else if (body && typeof body === 'object') {
        if (typeof body.data === 'object' && body.data !== null) {
          data = body.data;
        } else {
          const { success: _s, message: _m, ...rest } = body;
          data = rest;
        }
      }

      const standardized = {
        success: isSuccess,
        message,
        data,
      };

      // Expose standardized body for downstream logging/metrics middleware
      try {
        (res as any).locals = (res as any).locals || {};
        (res as any).locals.standardizedBody = standardized;
      } catch {}

      return originalJson(standardized);
    } catch (e) {
      return originalJson({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        data: {},
      });
    }
  };

  next();
}
