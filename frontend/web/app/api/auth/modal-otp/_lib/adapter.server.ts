import 'server-only';

import { NextResponse, type NextRequest } from 'next/server';

/**
 * Minimal server-only #248 compatibility adapter, not another OTP backend.
 * On #231 integration, import authBackend/OWNER_COOKIE/AGENT_COOKIE and
 * setSessionCookie from api/auth/_lib/session.ts (#248), removing this shim.
 * The protocol and secure JSON routes can remain independent.
 */
export const OWNER_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
export const AGENT_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

/** Bound actual streamed bytes even for chunked requests without Content-Length. */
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
    const seconds = Math.max(
        0,
        Math.min(7 * 24 * 60 * 60, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)),
    );
    if (seconds < 1) throw new Error('Session already expired');
    response.cookies.set(OWNER_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: seconds,
    });
}
