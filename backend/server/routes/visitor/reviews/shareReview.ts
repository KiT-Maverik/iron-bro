import { Router, type Request, type Response } from 'express';
import { McpHttpError } from '../../../services/mcp/mcp.errors.js';
import { getPublicReviewSummary } from '../../../services/mcp/reviewSession.service.js';

/** Possession of 256-bit unlisted token is the only authorization; no user lookup. */
export const shareReviewRouter = Router();
shareReviewRouter.get('/api/reviews/share/:token', async (req: Request, res: Response) => {
    // Response is deliberately more restrictive than ordinary public catalog APIs.
    res.set('Cache-Control', 'private, no-store, max-age=0');
    res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.set('Referrer-Policy', 'no-referrer');
    try {
        const token = req.params.token;
        if (typeof token !== 'string') throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Report not found');
        res.json(await getPublicReviewSummary(token));
    } catch (error) {
        if (error instanceof McpHttpError) {
            res.status(404).json({ code: 'REVIEW_NOT_FOUND', message: 'Report not found' });
        } else {
            console.error('Public review summary unavailable');
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Could not load review report' });
        }
    }
});
