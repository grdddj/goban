import { Request, Response, NextFunction } from 'express';
import { logger } from '../lib/logger.js';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  const requestId = (req as Request & { requestId?: string }).requestId;

  logger.error(
    {
      event: 'Error::Unhandled',
      requestId,
      method: req.method,
      path: req.path,
      statusCode,
      error: {
        name: err.name,
        message: err.message,
        code: err.code,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      },
    },
    `Error: ${err.message}`
  );

  res.status(statusCode).json({
    error: err.code ?? 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message,
    ...(requestId && { requestId }),
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  const requestId = (req as Request & { requestId?: string }).requestId;

  logger.warn(
    { event: 'Route::NotFound', requestId, method: req.method, path: req.path },
    'Route not found'
  );

  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} not found`,
    ...(requestId && { requestId }),
  });
}
