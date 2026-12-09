import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
    AGENT_COOKIE,
    OWNER_COOKIE,
    agentLoginResponse,
    authBackend,
    authClientHeaders,
    ownerLoginResponse,
    setSessionCookie,
} from '../../_lib/session';
import { revokeBeforeSessionSwitch } from '../../_lib/replaceSession';
import { boundedJson } from '../../modal-otp/_lib/handler';
import { isOriginAuthorized } from '../../modal-otp/_lib/protocol';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const passwordInput = z
    .object({
        email: z.email().max(254).transform((value) => value.trim().toLowerCase()),
        password: z.string().min(1).max(256),
    })
    .strict();
const agentInput = z.object({ key: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) }).strict();

function privateJson(body: { code: string } | { authenticated: true }, status = 200): NextResponse {
    const response = NextResponse.json(body, { status });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Vary', 'Cookie');
    return response;
}

/**
 * JSON login for the modal. Preserve the existing native form endpoints for
 * backwards-compatible deep links while keeping password/agent sign-in in place.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ mode: string }> }) {
    const requestHost = request.headers.get('host');
    const publicOrigin = requestHost ? `${request.nextUrl.protocol}//${requestHost}` : request.nextUrl.origin;
    if (
        !isOriginAuthorized(
            request.headers.get('origin'),
            publicOrigin,
            request.headers.get('content-type'),
            request.headers.get('sec-fetch-site'),
        )
    )
        return privateJson({ code: 'FORBIDDEN' }, 403);

    const { mode } = await context.params;
    if (mode !== 'password' && mode !== 'agent') return privateJson({ code: 'NOT_FOUND' }, 404);

    let raw: unknown;
    try {
        raw = await boundedJson(request);
    } catch {
        return privateJson({ code: 'INVALID_REQUEST' }, 400);
    }
    const parsed = mode === 'password' ? passwordInput.safeParse(raw) : agentInput.safeParse(raw);
    if (!parsed.success) return privateJson({ code: 'INVALID_REQUEST' }, 400);

    try {
        const result =
            mode === 'password'
                ? await authBackend(
                      '/api/web/owner/login/password',
                      parsed.data,
                      undefined,
                      authClientHeaders(request),
                  )
                : await authBackend('/api/web/agent/login', parsed.data, undefined, authClientHeaders(request));

        if (!result.ok) {
            if (result.status === 429) return privateJson({ code: 'RATE_LIMITED' }, 429);
            if ([400, 401, 403, 404, 422].includes(result.status))
                return privateJson({ code: 'INVALID_CREDENTIALS' }, 422);
            return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
        }

        const session =
            mode === 'password'
                ? ownerLoginResponse.parse(await result.json())
                : agentLoginResponse.parse(await result.json());
        const scope = mode === 'password' ? 'human' : 'agent';
        const cookie = mode === 'password' ? OWNER_COOKIE : AGENT_COOKIE;
        const maxAge = Math.min(
            mode === 'password' ? 7 * 24 * 60 * 60 : 24 * 60 * 60,
            Math.floor((Date.parse(session.expiresAt) - Date.now()) / 1_000),
        );
        if (!Number.isFinite(maxAge) || maxAge < 1) return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);

        await revokeBeforeSessionSwitch(
            {
                ownerToken: request.cookies.get(OWNER_COOKIE)?.value,
                agentToken: request.cookies.get(AGENT_COOKIE)?.value,
                nextScope: scope,
                nextToken: session.token,
            },
            authBackend,
        );

        const response = privateJson({ authenticated: true });
        setSessionCookie(response, cookie, session.token, maxAge);
        response.cookies.delete(mode === 'password' ? AGENT_COOKIE : OWNER_COOKIE);
        return response;
    } catch {
        // Never return upstream error bodies, session tokens, or submitted credentials.
        return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
    }
}
