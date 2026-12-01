import express from 'express';
import { mcpRouter } from './routes/mcp/index.js';

/** Only backend/server exposes business HTTP endpoints under /api/mcp. */
export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '32kb'}));
  app.get('/health', (_req, res) => res.json({status: 'ok'}));
  app.use('/api/mcp', mcpRouter);
  return app;
};
