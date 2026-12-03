import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { McpHttpError } from '../../../services/mcp/mcp.errors.js';
import { getAuthenticatedCiResults } from '../../../services/mcp/ciReviewToken.service.js';

export const reviewCiResultsRouter = Router();
/** Token is scoped to a single review; CI must set its OWN policy threshold. */
reviewCiResultsRouter.get('/api/reviews/:reviewSessionId/results', async (req: Request, res: Response) => {
    res.set('Cache-Control', 'private, no-store, max-age=0');
    res.set('X-Robots-Tag', 'noindex, noarchive');
    res.set('Referrer-Policy', 'no-referrer');
    try {
        const id = z.uuid().parse(req.params.reviewSessionId);
        const header = req.get('authorization') ?? '';
        if (!header.startsWith('Bearer ')) throw new McpHttpError(401, 'UNAUTHORIZED', 'Bearer token required');
        res.json(await getAuthenticatedCiResults(header.slice(7), id));
    } catch (error) {
        if (error instanceof McpHttpError || error instanceof z.ZodError) {
            const status = error instanceof McpHttpError ? error.status : 404;
            res.status(status).json({
                code: status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'PREMIUM_REQUIRED' : 'REVIEW_NOT_FOUND',
                message:
                    status === 401
                        ? 'Invalid review access token'
                        : status === 403
                          ? 'Active Premium required for CI review results'
                          : 'Review not found',
            });
        } else {
            console.error('Review CI results retrieval failed');
            res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Review results unavailable' });
        }
    }
});
