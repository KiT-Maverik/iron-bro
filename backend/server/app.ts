import express from 'express';
import { apiModule } from '@art/api';
import { listSignalsRouter, getSignalRouter } from './routes/visitor/signals/index.js';
import { mcpRouter } from './routes/mcp/index.js';

/** Only backend/server exposes business HTTP endpoints under /api/mcp. */
export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '32kb'}));
  app.get('/health', (_req, res) => res.json({status: 'ok'}));
  // Public UI catalog only: no cookies, API key or MCP report policy.
  app.use(apiModule.visitor, listSignalsRouter, getSignalRouter);
  app.use('/api/mcp', mcpRouter);
  return app;
};
