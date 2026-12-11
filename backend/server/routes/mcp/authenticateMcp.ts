import { timingSafeEqual } from 'node:crypto';
import { type Request, type RequestHandler } from 'express';
import { z } from 'zod';
import { config } from '../../config.js';

/** Trust the internal service key ONLY on the private HTTP boundary. */
export type McpAuthenticatedRequest = Request & { mcpUserId?: string };

export const authenticateMcpService: RequestHandler = (req, res, next) => {
    if (config.internalApiKey.length < 32) {
        res.status(503).json({ code: 'SERVICE_NOT_CONFIGURED', message: 'Internal MCP key is not configured' });
        return;
    }
    const expected = Buffer.from(config.internalApiKey);
    const received = Buffer.from(req.header('x-ironbro-internal-key') ?? '');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
        res.status(401).json({ code: 'UNAUTHORIZED', message: 'Internal authorization failed' });
        return;
    }
    next();
};

/** Account UUIDs have meaning only AFTER the trusted service key is verified. */
export const authenticateMcp: RequestHandler = (req, res, next) => {
    authenticateMcpService(req, res, () => {
        const identity = z.uuid().safeParse(req.header('x-ironbro-user-id'));
        if (!identity.success) {
            res.status(401).json({ code: 'UNAUTHORIZED', message: 'Verified MCP user ID is required' });
            return;
        }
        (req as McpAuthenticatedRequest).mcpUserId = identity.data;
        next();
    });
};
