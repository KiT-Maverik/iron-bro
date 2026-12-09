import { type NextRequest, type NextResponse } from 'next/server';
import {
    AGENT_COOKIE,
    OWNER_COOKIE,
    authBackend,
    boundedJson,
    privateJson,
    setSessionCookie,
} from '../_lib/adapter.server';
import { isOriginAuthorized, runModalOtp } from '../_lib/protocol';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * JSON-only BFF used by #251's modal; #248's native HTML form/303 routes
 * remain unchanged. Only this server handler can receive the bearer token.
 */
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ action: string }> },
): Promise<NextResponse> {
    if (
        !isOriginAuthorized(
            request.headers.get('origin'),
            request.nextUrl.origin,
            request.headers.get('content-type'),
            request.headers.get('sec-fetch-site'),
        )
    )
        return privateJson({ code: 'FORBIDDEN' }, 403);

    const { action } = await context.params;
    if (action !== 'start' && action !== 'complete') return privateJson({ code: 'NOT_FOUND' }, 404);

    let raw: unknown;
    try {
        raw = await boundedJson(request);
    } catch {
        return privateJson({ code: 'INVALID_REQUEST' }, 400);
    }

    try {
        const result = await runModalOtp(action, raw, authBackend, {
            owner: request.cookies.get(OWNER_COOKIE)?.value,
            agent: request.cookies.get(AGENT_COOKIE)?.value,
        });
        const response = privateJson(result.body, result.status);
        if (result.session) {
            setSessionCookie(response, result.session.token, result.session.expiresAt);
            if (result.clearAgent) response.cookies.delete(AGENT_COOKIE);
        }
        return response;
    } catch {
        // Never log/serialize upstream bodies, OTPs, email addresses or tokens.
        return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
    }
}
