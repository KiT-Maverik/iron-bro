import { McpApiError } from '@iron-bro/api/mcp';
import type { McpApiContext } from '@iron-bro/api/mcp';
import { z } from 'zod';

/** A verified MCP authInfo identity, never caller-selected tool arguments. */
export type McpInvocationContext = { http?: { authInfo?: { extra?: Record<string, unknown> } } };

export function requireMcpApiContext(ctx?: McpInvocationContext): McpApiContext {
    const identity = ctx?.http?.authInfo?.extra?.userId;
    if (!z.uuid().safeParse(identity).success) {
        throw new McpApiError(401, 'MCP_AUTH_REQUIRED', 'A verified MCP user identity is required');
    }
    const baseUrl = process.env.IRON_BRO_BACKEND_URL;
    const serviceToken = process.env.IRON_BRO_INTERNAL_API_KEY;
    if (!baseUrl || !serviceToken) {
        throw new McpApiError(503, 'SERVICE_NOT_CONFIGURED', 'MCP backend connection is not configured');
    }
    return { userId: identity as string, baseUrl, serviceToken };
}

export function mcpToolFailure(cause: unknown) {
    const error =
        cause instanceof McpApiError
            ? cause
            : new McpApiError(502, 'BACKEND_UNAVAILABLE', 'MCP backend could not complete the request');
    return {
        isError: true as const,
        content: [
            {
                type: 'text' as const,
                text: JSON.stringify({
                    code: error.code,
                    message: error.message,
                    ...(error.details === undefined ? {} : { details: error.details }),
                }),
            },
        ],
    };
}

export function mcpToolSuccess<T extends Record<string, unknown>>(value: T) {
    return { structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] };
}
