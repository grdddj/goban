import pino from 'pino';
import { mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

const LOG_LEVEL = process.env.LOG_LEVEL ?? 'info';
const LOG_FILE = process.env.LOG_FILE ?? './logs/server.log';
const NODE_ENV = process.env.NODE_ENV ?? 'development';

function ensureDirectoryExists(filePath: string): void {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

function createLogger(): pino.Logger {
  // Silent logger for tests
  if (NODE_ENV === 'test' || LOG_LEVEL === 'silent') {
    return pino({ level: 'silent' });
  }

  const targets: pino.TransportTargetOptions[] = [];

  // Always log to file
  ensureDirectoryExists(LOG_FILE);
  targets.push({
    target: 'pino/file',
    options: { destination: LOG_FILE },
    level: LOG_LEVEL,
  });

  // Pretty print to console in development
  if (NODE_ENV === 'development') {
    targets.push({
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
      level: LOG_LEVEL,
    });
  } else {
    // JSON to stdout in production
    targets.push({
      target: 'pino/file',
      options: { destination: 1 }, // stdout
      level: LOG_LEVEL,
    });
  }

  return pino({
    level: LOG_LEVEL,
    transport: {
      targets,
    },
  });
}

export const logger = createLogger();

export function createChildLogger(context: Record<string, unknown>): pino.Logger {
  return logger.child(context);
}
