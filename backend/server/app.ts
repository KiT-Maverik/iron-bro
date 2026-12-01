import express from 'express';
import cors from 'cors';
import { signalsRouter } from './routes/visitor/signals.js';
import { mcpRouter } from './routes/mcp/index.js';

/** Only backend/server exposes business HTTP endpoints under /api/mcp. */
export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '32kb'}));
  app.get('/health', (_req, res) => res.json({status: 'ok'}));
  // Public UI catalog only: no cookies, API key or MCP report policy.
  app.use('/api/visitor/signals', cors({origin:'*', methods:['GET']}), signalsRouter);
  app.use('/api/mcp', mcpRouter);
  return app;
};
