import { Request, Response, NextFunction } from 'express';
import { logger } from '../lib/logger.js';

export interface RequestLogContext {
  method: string;
  path: string;
  query: Record<string, unknown>;
  ip: string | undefined;
  userAgent: string | undefined;
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startTime = process.hrtime.bigint();
  const requestId = generateRequestId();

  // Attach request ID to request object for use in other handlers
  (req as Request & { requestId: string }).requestId = requestId;

  const context: RequestLogContext = {
    method: req.method,
    path: req.path,
    query: req.query as Record<string, unknown>,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  };

  logger.info({ event: 'Request::Start', requestId, ...context }, `→ ${req.method} ${req.path}`);

  // Capture response
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1_000_000;

    const logData = {
      event: 'Request::End',
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      contentLength: res.get('content-length'),
    };

    if (res.statusCode >= 500) {
      logger.error(logData, `← ${req.method} ${req.path} ${res.statusCode}`);
    } else if (res.statusCode >= 400) {
      logger.warn(logData, `← ${req.method} ${req.path} ${res.statusCode}`);
    } else {
      logger.info(logData, `← ${req.method} ${req.path} ${res.statusCode}`);
    }
  });

  next();
}

function generateRequestId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}
