import type { z } from 'zod';

export type PublicApiOptions = {
    /** Backend origin, e.g. https://api.example.com (may be NEXT_PUBLIC_API_BASE_URL). */
    baseUrl?: string;
    fetcher?: typeof fetch;
};

export class PublicApiError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
    ) {
        super(message);
        this.name = 'PublicApiError';
    }
}

export async function publicGet<T>(path: string, schema: z.ZodType<T>, options: PublicApiOptions = {}): Promise<T> {
    const baseUrl = options.baseUrl ?? process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!baseUrl) throw new PublicApiError(503, 'API_NOT_CONFIGURED', 'Public API origin is not configured');
    const response = await (options.fetcher ?? fetch)(new URL(path, baseUrl), {
        method: 'GET',
        headers: { accept: 'application/json' },
        // Public catalog requests must never forward MCP credentials or cookies.
        credentials: 'omit',
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const error = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
        throw new PublicApiError(
            response.status,
            typeof error.code === 'string' ? error.code : 'HTTP_ERROR',
            typeof error.message === 'string' ? error.message : 'Public catalog request failed',
        );
    }
    return schema.parse(payload);
}
