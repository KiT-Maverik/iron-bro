import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { agentSnapshot, revokeSession, signInAgentKey } from '../services/auth/meatbagAuth.service.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { getReviewDetails, listReviewHistory } from '../services/webReview.service.js';
import { getSessionBearer, requireAgentScope, type AgentAuthenticatedRequest } from './requireOwnerAuth.js';

import { requireAuthClientBudget } from './authClientBudget.js';

export const agentWebRouter = Router();
function endpoint(op: (req: Request) => Promise<unknown>) {
    return async (req: Request, res: Response) => {
        res.set({
            'Cache-Control': 'private, no-store',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'Referrer-Policy': 'no-referrer',
        });
        try {
            res.json(await op(req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid agent request' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                console.error('Agent web access unavailable');
                res.status(503).json({ code: 'AGENT_UNAVAILABLE', message: 'Agent access unavailable' });
            }
        }
    };
}
agentWebRouter.post(
    '/api/web/agent/login',
    endpoint(async (req) => {
        await requireAuthClientBudget(req, 'agent');
        const { key } = z
            .object({ key: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) })
            .strict()
            .parse(req.body);
        return signInAgentKey(key);
    }),
);
agentWebRouter.use('/api/web/agent', requireAgentScope);
agentWebRouter.get(
    '/api/web/agent/me',
    endpoint((req) => agentSnapshot((req as AgentAuthenticatedRequest).agent!.ironbroId)),
);
agentWebRouter.get(
    '/api/web/agent/reviews',
    endpoint((req) => listReviewHistory((req as AgentAuthenticatedRequest).agent!.ironbroId, { limit: 50 })),
);
agentWebRouter.get(
    '/api/web/agent/reviews/:id',
    endpoint((req) =>
        getReviewDetails(z.uuid().parse(req.params.id), (req as AgentAuthenticatedRequest).agent!.ironbroId),
    ),
);
agentWebRouter.post(
    '/api/web/agent/logout',
    endpoint(async (req) => {
        await revokeSession(getSessionBearer(req));
        return { loggedOut: true };
    }),
);
