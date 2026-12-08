import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import type { WebLogout_Output } from '@iron-bro/contracts/api';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { exchangeWebLoginCode, revokeWebSession, authenticateWebSession } from '../services/webReviewAuth.service.js';

export const webAuthRouter = Router();
const loggedOut = { loggedOut: true } satisfies WebLogout_Output;
const bodySchema = z.object({ code: z.string().regex(/^iblogin_[a-f0-9]{64}$/) }).strict();
webAuthRouter.post('/api/web/auth/exchange', async (req: Request, res: Response) => {
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Robots-Tag', 'noindex');
    try {
        const { code } = bodySchema.parse(req.body);
        res.json(await exchangeWebLoginCode(code));
    } catch (error) {
        // All invalid, expired, reused or malformed codes are indistinguishable.
        if (error instanceof McpHttpError || error instanceof z.ZodError)
            res.status(401).json({ code: 'UNAUTHORIZED', message: 'Invalid or expired sign-in code' });
        else {
            console.error('Browser sign-in exchange failed');
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Sign-in unavailable' });
        }
    }
});
webAuthRouter.post('/api/web/auth/logout', async (req: Request, res: Response) => {
    res.set('Cache-Control', 'private, no-store');
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    try {
        await authenticateWebSession(token);
        await revokeWebSession(token);
        res.json(loggedOut);
    } catch {
        // Logout remains harmless even for an expired local session.
        res.json(loggedOut);
    }
});
