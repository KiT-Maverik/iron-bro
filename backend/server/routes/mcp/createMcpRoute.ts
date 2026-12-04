import { Router, type Response } from 'express';
import { z } from 'zod';
import { mcpApiBase } from '@iron-bro/api/mcp';
import { McpHttpError } from '../../services/mcp/mcp.errors.js';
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
            res.json(await operation(payload, req.mcpUserId!));
        } catch (error) {
            if (error instanceof z.ZodError) {
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid MCP API payload' });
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
