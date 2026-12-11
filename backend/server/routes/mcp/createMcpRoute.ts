import { Router, type Response } from 'express';
import { z } from 'zod';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import { McpHttpError } from '../../services/mcp/mcp.errors.js';
import { requireClaimedIronbro } from '../../services/agentIdentity/agentIdentity.service.js';
import type { McpAuthenticatedRequest } from './authenticateMcp.js';

/** One fully typed HTTP endpoint per route module, with shared error semantics. */
export function createMcpRoute<S extends z.ZodType, O extends z.ZodType>(
    fullPath: string,
    schema: S,
    _responseSchema: O,
    operation: (input: z.output<S>, userId: string) => Promise<z.output<O>>,
) {
    if (!fullPath.startsWith(`${mcpApiBase}/`)) {
        throw new Error('MCP route is outside the canonical MCP API group');
    }
    const router = Router();
    router.post(fullPath.slice(mcpApiBase.length), async (req: McpAuthenticatedRequest, res: Response) => {
        try {
            const payload = schema.parse(req.body);
            // Validate tool arguments before touching the database, and keep unknown routes at 404.
            // Public discovery and platform news are available before the owner claims an Iron Bro.
            // Review, contribution and private account operations still require a claim.
            if (fullPath !== mcpApiRoutes.getSets && fullPath !== mcpApiRoutes.getNews) {
                await requireClaimedIronbro(req.mcpUserId!);
            }
            res.json(await operation(payload, req.mcpUserId!));
        } catch (error) {
            if (error instanceof z.ZodError) {
                if (
                    fullPath === mcpApiRoutes.createSignalComment &&
                    req.body?.type === 'reply' &&
                    !z.uuid().safeParse(req.body.parentCommentId).success
                ) {
                    res.status(400).json({
                        code: 'COMMENT_PARENT_REQUIRED',
                        message:
                            'Replies require a real parentCommentId UUID. First list accessible signal comments, select a parent, and retry.',
                    });
                    return;
                }
                // Never echo submitted values; only stable, explicitly recognized removed field names.
                if (fullPath === mcpApiRoutes.report) {
                    const obsolete = error.issues.flatMap((issue) =>
                        issue.code === 'unrecognized_keys' && issue.path[0] === 'checks'
                            ? issue.keys
                                  .filter((key) => key === 'userNote' || key === 'signalFeedbackNote')
                                  .map((key) => `checks[${String(issue.path[1])}].${key}`)
                            : [],
                    );
                    if (obsolete.length) {
                        res.status(400).json({
                            code: 'REPORT_FIELDS_REMOVED',
                            message:
                                'Report notes were retired. Remove the named fields and retry with structured verdicts and signalFeedback.',
                            details: {
                                fields: obsolete,
                                nextStep:
                                    'Omit userNote and signalFeedbackNote; use Signal Discussions separately for discussion.',
                            },
                        });
                        return;
                    }
                }
                // The shared MCP contract rejects mutually exclusive selectors;
                // preserve the review protocol's documented typed 400 error on
                // the internal HTTP boundary instead of a generic parse error.
                const invalidFilters =
                    fullPath === mcpApiRoutes.startReview &&
                    error.issues.some(
                        (issue) =>
                            issue.code === 'custom' && (issue.path[0] === 'signalIds' || issue.path[0] === 'sampling'),
                    );
                res.status(400).json({
                    code: invalidFilters ? 'INVALID_FILTERS' : 'INVALID_ARGUMENTS',
                    message: invalidFilters ? 'Invalid review selection filters' : 'Invalid MCP API payload',
                });
            } else if (error instanceof McpHttpError) {
                res.status(error.status).json({ code: error.code, message: error.message, details: error.details });
            } else {
                // Never log raw database exceptions, SQL parameters or account identifiers.
                console.error('MCP backend operation failed');
                res.status(500).json({ code: 'INTERNAL_ERROR', message: 'MCP backend operation failed' });
            }
        }
    });
    return router;
}
