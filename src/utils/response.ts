import { Response } from 'express';

export interface StandardResponseBody<T = Record<string, unknown>> {
  success: boolean;
  message: string;
  data: T | Record<string, unknown>;
}

export function sendStandardResponse<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T | Record<string, unknown> = {}
) {
  const body: StandardResponseBody<T> = {
    success: true,
    message,
    data,
  };
  return res.status(statusCode).json(body);
}

export function sendStandardError(
  res: Response,
  statusCode: number,
  message: string
) {
  const body: StandardResponseBody = {
    success: false,
    message,
    data: {},
  } as any;
  return res.status(statusCode).json(body);
}
