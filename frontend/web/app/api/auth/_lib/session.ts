import 'server-only';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const OWNER_COOKIE = process.env.NODE_ENV === 'production' ?
    '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
export const AGENT_COOKIE = process.env.NODE_ENV === 'production' ?
    '__Host-ironbro_agent_session' : 'ironbro_agent_session';

const ownerToken = z.string().regex(/^ibh_[A-Za-z0-9_-]{43}$/);
const agentToken = z.string().regex(/^ibagent_[A-Za-z0-9_-]{43}$/);
export const ownerLoginResponse = z.object({
    token: ownerToken, scope: z.literal('human'), expiresAt: z.iso.datetime(),
}).strict();
export const agentLoginResponse = z.object({
    token: agentToken, scope: z.literal('agent'), expiresAt: z.iso.datetime(), ironbroId: z.uuid(),
}).strict();

export function sameOriginForm(request: NextRequest): boolean {
    return request.headers.get('origin') === request.nextUrl.origin;
}

export class AuthBodyError extends Error {
    constructor(public status: number) { super('Invalid or oversized authentication form'); }
}
/** Actual streamed bytes are bounded, including chunked and missing Content-Length. */
export async function parseBoundedForm(request: NextRequest): Promise<URLSearchParams> {
    if (request.headers.get('content-type')?.split(';', 1)[0].trim() !== 'application/x-www-form-urlencoded')
        throw new AuthBodyError(415);
    if (!request.body) throw new AuthBodyError(400);
    const reader = request.body.getReader();
    const parts: Uint8Array[] = [];
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > 8192) throw new AuthBodyError(413);
            parts.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    const form = new URLSearchParams(new TextDecoder('utf-8', { fatal: true })
        .decode(Buffer.concat(parts.map(part => Buffer.from(part)), length)));
    for (const key of form.keys()) {
        if (form.getAll(key).length !== 1) throw new AuthBodyError(400);
    }
    return form;
}

/**
 * The BFF accepts Cloudflare's client-IP header only when its origin is inaccessible
 * without Cloudflare. In production a missing trusted edge is fail-closed, not global quota.
 * No raw IP is passed to the backend.
 */
export function authClientHeaders(request: NextRequest): Record<string, string> {
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY ?? '';
    if (secret.length < 32) throw new Error('Internal authentication key unavailable');
    let clientIp = '127.0.0.1';
    if (process.env.NODE_ENV === 'production') {
        if (process.env.IRON_BRO_CF_AUTH_EDGE !== 'true')
            throw new Error('Trusted auth edge not configured');
        clientIp = request.headers.get('cf-connecting-ip') ?? '';
        if (!isIP(clientIp)) throw new Error('Missing trusted client address');
    }
    const id = createHmac('sha256', secret).update('auth-client:' + clientIp).digest('hex');
    const signature = createHmac('sha256', secret).update('auth-client-proof:' + id).digest('hex');
    return { 'x-ironbro-auth-client': id, 'x-ironbro-auth-client-sig': signature };
}
export function privateRedirect(request: NextRequest, path: string): NextResponse {
    const response = NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
export function setSessionCookie(
    response: NextResponse, cookie: typeof OWNER_COOKIE | typeof AGENT_COOKIE, token: string, maxAge: number,
) {
    response.cookies.set(cookie, token, {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
        path: '/', maxAge,
    });
    response.headers.set('Cache-Control', 'private, no-store');
}
export async function authBackend(path: string, body?: unknown, token?: string, clientHeaders?: Record<string, string>): Promise<Response> {
    const host = process.env.IRON_BRO_BACKEND_URL;
    if (!host) throw new Error('Auth backend unavailable');
    return fetch(new URL(path, host), {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
            'content-type': 'application/json',
            ...(token ? { authorization: 'Bearer ' + token } : {}),
            ...(clientHeaders ?? {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
}
