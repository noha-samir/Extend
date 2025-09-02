export class AppError extends Error {
  statusCode: number;
  code: string | number | undefined;

  constructor(
    message: string,
    statusCode: number = 400,
    code?: string | number
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }
}
