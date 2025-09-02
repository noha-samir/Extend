import { NextFunction, Request, Response } from 'express';

function getDefaultMessageForStatus(statusCode: number): string {
  if (statusCode >= 200 && statusCode < 300) return 'OK';
  if (statusCode === 400) return 'Bad request';
  if (statusCode === 401) return 'Unauthorized';
  if (statusCode === 403) return 'Forbidden';
  if (statusCode === 404) return 'Not found';
  if (statusCode === 409) return 'Conflict';
  if (statusCode === 422) return 'Unprocessable entity';
  if (statusCode >= 500) return 'Internal server error';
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

      const standardized = {
        success: isSuccess,
        message,
        data: isSuccess ? (body && typeof body === 'object' ? body : {}) : {},
      };

      return originalJson(standardized);
    } catch (e) {
      return originalJson({
        success: false,
        message: 'Internal server error',
        data: {},
      });
    }
  };

  next();
}
