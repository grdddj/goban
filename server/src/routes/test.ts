import { Router, Request, Response } from 'express';
import { resetDatabase } from '../db/index.js';
import { logger } from '../lib/logger.js';

export const testRouter = Router();

testRouter.post('/reset-db', (_req: Request, res: Response) => {
  try {
    resetDatabase();
    logger.info({ event: 'Database::Reset' }, 'Test database reset');
    res.json({ status: 'reset' });
  } catch (error) {
    logger.error({ event: 'Database::ResetError', error }, 'Failed to reset test database');
    res.status(500).json({ error: 'RESET_FAILED', message: 'Failed to reset database' });
  }
});
