import 'server-only';

import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

/**
 * Temporary narrow #248 compatibility adapter; do not create a second OTP store.
 * #231 integration: replace these exports with imports from
 * api/auth/_lib/session.ts in #248 (authBackend, OWNER_COOKIE, AGENT_COOKIE,
 * ownerLoginResponse, setSessionCookie). Keep the JSON handler contract intact.
 */
export const OWNER_COOKIE = process.env.NODE_ENV === 'production'
    ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
export const AGENT_COOKIE = process.env.NODE_ENV === 'production'
    ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

export const ownerLoginResponse = z.object({
    token: z.string().regex(/^ibh_[A-Za-z0-9_-]{43}$/),
    scope: z.literal('human'),
    expiresAt: z.iso.datetime(),
}).strict();

export function isSameOriginJson(request: NextRequest): boolean {
    return request.headers.get('origin') === request.nextUrl.origin
        && request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() === 'application/json'
        && !['cross-site', 'same-site'].includes(request.headers.get('sec-fetch-site') ?? '');
}

/** Verify real bytes, not the Content-Length header (chunked requests can omit it). */
export async function boundedJson(request: NextRequest): Promise<unknown> {
    if (!request.body) throw new Error('Missing request body');
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > 2_048) {
                await reader.cancel();
                throw new Error('Request too large');
            }
            chunks.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown;
}

export async function authBackend(path: string, body: unknown, token?: string): Promise<Response> {
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) throw new Error('Auth backend unavailable');
    return fetch(new URL(path, backend), {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
    });
}

export function privateJson(payload: unknown, status = 200): NextResponse {
    const response = NextResponse.json(payload, { status });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Vary', 'Cookie');
    return response;
}

export function setSessionCookie(response: NextResponse, token: string, expiresAt: string): void {
    const seconds = Math.max(0, Math.min(7 * 24 * 60 * 60, Math.floor(
        (new Date(expiresAt).getTime() - Date.now()) / 1000,
    )));
    if (seconds < 1) throw new Error('Session already expired');
    response.cookies.set(OWNER_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: seconds,
    });
}

export function mapUpstreamFailure(status: number): { status: number; code: string } {
    if (status === 429) return { status: 429, code: 'RATE_LIMITED' };
    if (status === 400 || status === 401 || status === 404 || status === 410 || status === 422)
        return { status: 422, code: 'INVALID_OR_EXPIRED_CODE' };
    return { status: 503, code: 'AUTH_UNAVAILABLE' };
}
