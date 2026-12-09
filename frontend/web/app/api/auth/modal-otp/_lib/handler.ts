import { NextResponse, type NextRequest } from 'next/server';
import { type AuthPost, isOriginAuthorized, runModalOtp } from './protocol';

/**
 * Actual Next request / response boundary, with transport dependencies injected
 * so route tests exercise Cookie and Origin behavior without #248's sibling.
 */
export type ModalOtpDependencies = {
    post: AuthPost;
    clientHeaders: (request: NextRequest) => Record<string, string>;
    ownerCookie: string;
    agentCookie: string;
    secureCookie: boolean;
};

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

function privateJson(body: Record<string, unknown>, status = 200): NextResponse {
    const response = NextResponse.json(body, { status });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Vary', 'Cookie');
    return response;
}

export async function handleModalOtp(
    request: NextRequest,
    context: { params: Promise<{ action: string }> },
    deps: ModalOtpDependencies,
): Promise<NextResponse> {
    // Some Next reverse-proxy/dev deployments normalize nextUrl.origin to an
    // internal hostname. The actual HTTP Host header is the browser-visible
    // authority; compare Origin against it, not an internal rewrite origin.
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

    const { action } = await context.params;
    if (action !== 'start' && action !== 'complete') return privateJson({ code: 'NOT_FOUND' }, 404);

    let raw: unknown;
    try {
        raw = await boundedJson(request);
    } catch {
        return privateJson({ code: 'INVALID_REQUEST' }, 400);
    }
    try {
        const result = await runModalOtp(
            action,
            raw,
            (path, body, token) =>
                deps.post(
                    path,
                    body,
                    token,
                    path.startsWith('/api/web/owner/login/email/') ? deps.clientHeaders(request) : undefined,
                ),
            {
                owner: request.cookies.get(deps.ownerCookie)?.value,
                agent: request.cookies.get(deps.agentCookie)?.value,
            },
        );

        let maxAge = 0;
        if (result.session) {
            maxAge = Math.min(
                7 * 24 * 60 * 60,
                Math.floor((new Date(result.session.expiresAt).getTime() - Date.now()) / 1_000),
            );
            if (!Number.isFinite(maxAge) || maxAge < 1) return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
        }

        const response = privateJson(result.body, result.status);
        if (result.session) {
            response.cookies.set(deps.ownerCookie, result.session.token, {
                httpOnly: true,
                secure: deps.secureCookie,
                sameSite: 'lax',
                path: '/',
                maxAge,
            });
            if (result.clearAgent) response.cookies.delete(deps.agentCookie);
        }
        return response;
    } catch {
        // Never expose or log bearer, email, OTP, or backend error responses.
        return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
    }
}
