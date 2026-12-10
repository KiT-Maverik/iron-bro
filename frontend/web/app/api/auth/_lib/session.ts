import 'server-only';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isQaBackendEnabled, qaAuthBackend } from '../../../_lib/qaBackend';

export const OWNER_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
export const AGENT_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

const ownerToken = z.string().regex(/^ibh_[A-Za-z0-9_-]{43}$/);
const agentToken = z.string().regex(/^ibagent_[A-Za-z0-9_-]{43}$/);
export const ownerLoginResponse = z
    .object({
        token: ownerToken,
        scope: z.literal('human'),
        expiresAt: z.iso.datetime(),
    })
    .strict();
export const agentLoginResponse = z
    .object({
        token: agentToken,
        scope: z.literal('agent'),
        expiresAt: z.iso.datetime(),
        ironbroId: z.uuid(),
    })
    .strict();

export { AuthBodyError, parseBoundedForm, sameOriginForm } from './formBody';
export { authClientHeaders } from './authClientHeaders';

export function privateRedirect(request: NextRequest, path: string): NextResponse {
    const response = NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
export function setSessionCookie(
    response: NextResponse,
    cookie: typeof OWNER_COOKIE | typeof AGENT_COOKIE,
    token: string,
    maxAge: number,
) {
    response.cookies.set(cookie, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge,
    });
    response.headers.set('Cache-Control', 'private, no-store');
}
export async function authBackend(
    path: string,
    body?: unknown,
    token?: string,
    clientHeaders?: Record<string, string>,
): Promise<Response> {
    const host = process.env.IRON_BRO_BACKEND_URL;
    if (isQaBackendEnabled()) return qaAuthBackend(path, body, token);
    if (!host) throw new Error('Auth backend unavailable');
    return fetch(new URL(path, host), {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
            'content-type': 'application/json',
            ...(token ? { authorization: 'Bearer ' + token } : {}),
            ...(clientHeaders ?? {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
    });
}
