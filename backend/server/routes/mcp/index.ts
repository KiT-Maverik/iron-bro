import { timingSafeEqual } from 'node:crypto';
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { mcpApiRoutes } from '@art/api/mcp';
import {
  AddSignalApi_Request_Schema, GetSignalsApi_Request_Schema,
  GetSignalsPremiumApi_Request_Schema, ReportApi_Request_Schema,
} from '@art/contracts/api';
import { config } from '../../config.js';
import { deliverSignals, proposeSignal, saveReport } from '../../services/mcp/mcp.service.js';
import { McpHttpError } from '../../services/mcp/mcp.errors.js';

export const mcpRouter = Router();
type AuthorizedRequest = Request & {mcpUserId?: string};

/** Only the trusted MCP server can forward a previously authenticated identity. */
mcpRouter.use((req: AuthorizedRequest, res: Response, next: NextFunction) => {
  if (!config.internalApiKey) {
    res.status(503).json({code: 'SERVICE_NOT_CONFIGURED', message: 'Internal MCP API credential is not configured'});
    return;
  }
  const provided = req.header('x-ironbro-internal-key') ?? '';
  const expected = Buffer.from(config.internalApiKey);
  const received = Buffer.from(provided);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    res.status(401).json({code: 'UNAUTHORIZED', message: 'Internal authorization failed'});
    return;
  }
  const parsed = z.uuid().safeParse(req.header('x-ironbro-user-id'));
  if (!parsed.success) {
    res.status(401).json({code: 'UNAUTHORIZED', message: 'Verified MCP user ID is required'});
    return;
  }
  req.mcpUserId = parsed.data;
  next();
});

function route(
  path: string,
  schema: {parse: (input: unknown) => unknown},
  handler: (input: never, userId: string) => Promise<unknown>,
) {
  mcpRouter.post(path.replace(/^\/api\/mcp/, ''), async (req: AuthorizedRequest, res: Response) => {
    try {
      const input = schema.parse(req.body);
      const data = await handler(input as never, req.mcpUserId!);
      res.json(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({code: 'INVALID_ARGUMENTS', message: 'Invalid MCP API payload'});
      } else if (error instanceof McpHttpError) {
        res.status(error.status).json({code: error.code, message: error.message, details: error.details});
      } else {
        // Do not send stack traces, SQL text, or other internal information to the caller.
        console.error('MCP backend error', error);
        res.status(500).json({code: 'INTERNAL_ERROR', message: 'MCP backend operation failed'});
      }
    }
  });
}

route(mcpApiRoutes.getSignals, GetSignalsApi_Request_Schema,
  (input, userId) => deliverSignals(input, userId, false));
route(mcpApiRoutes.getSignalsPremium, GetSignalsPremiumApi_Request_Schema,
  (input, userId) => deliverSignals(input, userId, true));
route(mcpApiRoutes.report, ReportApi_Request_Schema, saveReport);
route(mcpApiRoutes.addSignal, AddSignalApi_Request_Schema, proposeSignal);
