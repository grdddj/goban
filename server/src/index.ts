import { app } from './app.js';
import { initDatabase, closeDatabase } from './db/index.js';
import { logger } from './lib/logger.js';

const PORT = process.env.PORT ?? 3000;

// Initialize database
initDatabase();
logger.info({ event: 'Server::Init' }, 'Database initialized');

const server = app.listen(PORT, () => {
  logger.info({ event: 'Server::Start', port: PORT }, `Server running on http://localhost:${PORT}`);
});

function shutdown(): void {
  logger.info({ event: 'Server::Shutdown' }, 'Shutting down...');
  server.close(() => {
    closeDatabase();
    logger.info({ event: 'Server::Closed' }, 'Server closed');
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export { app };
