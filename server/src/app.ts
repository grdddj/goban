import express from 'express';
import cors from 'cors';
import { gamesRouter } from './routes/games.js';
import { testRouter } from './routes/test.js';
import {
  requestLogger,
  metricsMiddleware,
  metricsCollector,
  errorHandler,
  notFoundHandler,
} from './middleware/index.js';

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use(metricsMiddleware);

// Routes
app.use('/api/games', gamesRouter);

// Test routes (not available in production)
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/test', testRouter);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/metrics', (_req, res) => {
  res.json(metricsCollector.getSummary());
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);
