import express from 'express';
import { apiModule } from '@iron-bro/api';
import { mcpApiBase } from '@iron-bro/api/mcp';
import { listSignalsRouter, getSignalRouter } from './routes/visitor/signals/index.js';
import { mcpRouter } from './routes/mcp/index.js';
import { reporterProfileRouter } from './routes/user/reporterProfile.js';

/** Backend/server hosts public catalog reads and protected MCP business endpoints. */
export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '32kb'}));
  app.get('/health', (_req, res) => res.json({status: 'ok'}));
  // Public UI catalog only: no cookies, API key or MCP report policy.
  app.use(apiModule.visitor, listSignalsRouter, getSignalRouter);
  app.use(mcpApiBase, mcpRouter);
  // Private account API: requires the same trusted service authentication, not a browser-chosen ID.
  app.use(apiModule.user, reporterProfileRouter);
  return app;
};
