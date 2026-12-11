import type { z } from 'zod';
export type McpApiContext = {
    /** Verified MCP identity; never accepted as an MCP tool argument. */
    userId: string;
    /** Server-only service credential. */
    serviceToken: string;
    baseUrl: string;
};
export class McpApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
        readonly details?: unknown,
    ) {
        super(message);
        this.name = 'McpApiError';
    }
}
export async function postMcpApi<T>(
    ctx: McpApiContext,
    path: string,
    payload: unknown,
    responseSchema: z.ZodType<T>,
    fetcher: typeof fetch = fetch,
): Promise<T> {
    if (!ctx.userId || !ctx.serviceToken || !ctx.baseUrl) {
        throw new McpApiError(
            503,
            'SERVICE_NOT_CONFIGURED',
            'Missing authenticated identity or internal API connection',
        );
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
        const response = await fetcher(new URL(path, ctx.baseUrl).toString(), {
            method: 'POST',
            cache: 'no-store',
            signal: controller.signal,
            headers: {
                'content-type': 'application/json',
                'x-ironbro-internal-key': ctx.serviceToken,
                'x-ironbro-user-id': ctx.userId,
            },
            body: JSON.stringify(payload),
        });
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) {
            const error = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
            throw new McpApiError(
                response.status,
                typeof error.code === 'string' ? error.code : 'BACKEND_ERROR',
                typeof error.message === 'string' ? error.message : 'Backend rejected MCP API request',
                error.details,
            );
        }
        return responseSchema.parse(body);
    } finally {
        clearTimeout(timer);
    }
}
