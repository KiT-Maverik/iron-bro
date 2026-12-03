import { type Request, type RequestHandler } from 'express';
import { authenticateWebSession } from '../services/webReviewAuth.service.js';

/** Browser-facing handlers trust only this credential, never a supplied user ID. */
export type WebAuthenticatedRequest = Request & { webUserId?: string };
export const requireWebSession: RequestHandler = async (req, res, next) => {
    const header = req.header('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    try {
        (req as WebAuthenticatedRequest).webUserId = await authenticateWebSession(token);
        res.set('Cache-Control', 'private, no-store');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        next();
    } catch {
        res.status(401).json({ code: 'UNAUTHORIZED', message: 'Browser session expired or invalid' });
    }
};
