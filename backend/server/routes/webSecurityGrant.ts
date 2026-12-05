import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireWebSession, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { createSecurityGrant, getEligibleSecurityGrantSignals } from '../services/security/securityGrant.service.js';

export const webSecurityGrantRouter = Router();
/**
 * Authorization bearer is obtained exclusively from the HttpOnly web session
 * by the first-party Next.js server. No cookie authentication, no CORS and no
 * GET mutation: cross-site form submissions cannot mint a token.
 */
webSecurityGrantRouter.use('/api/web/security', requireWebSession);
const grantRequest = z
    .object({
        requestId: z.uuid(),
        signalIds: z.array(z.uuid()).min(1).max(100),
    })
    .strict()
    .refine((input) => new Set(input.signalIds).size === input.signalIds.length);

const endpoint =
    (operation: (req: WebAuthenticatedRequest) => Promise<unknown>) =>
    async (req: WebAuthenticatedRequest, res: Response) => {
        res.set('Cache-Control', 'private, no-store');
        res.set('Pragma', 'no-cache');
        res.set('Referrer-Policy', 'no-referrer');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        res.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid authorization scope' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                // Never log request headers, body, JWTs, SQL parameters or error objects.
                console.error('Security grant service unavailable');
                res.status(503).json({ code: 'SERVICE_UNAVAILABLE', message: 'Security authorization unavailable' });
            }
        }
    };

webSecurityGrantRouter.get(
    '/api/web/security/authorizations/:requestId',
    endpoint((req) => getEligibleSecurityGrantSignals(z.uuid().parse(req.params.requestId), req.webUserId!)),
);
webSecurityGrantRouter.post(
    '/api/web/security/authorizations',
    endpoint((req) => {
        const { requestId, signalIds } = grantRequest.parse(req.body);
        return createSecurityGrant(requestId, signalIds, req.webUserId!);
    }),
);
