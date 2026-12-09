import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
    AGENT_COOKIE, OWNER_COOKIE, authBackend, boundedJson, isSameOriginJson,
    mapUpstreamFailure, ownerLoginResponse, privateJson, setSessionCookie,
} from '../_lib/adapter.server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const startInput = z.object({
    email: z.email().max(254).transform((email) => email.trim().toLowerCase()),
}).strict();
const completeInput = z.object({
    challengeId: z.uuid(),
    code: z.string().regex(/^[0-9]{8}$/),
}).strict();
const started = z.object({
    accepted: z.literal(true),
    challengeId: z.uuid(),
    expiresAt: z.iso.datetime(),
}).strict();

/**
 * JSON-only BFF used by #251's login dialog. The #248 HTML form/303 routes
 * stay untouched. All privileged auth exchange is performed on the Next server.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }): Promise<NextResponse> {
    if (!isSameOriginJson(request)) return privateJson({ code: 'FORBIDDEN' }, 403);

    const { action } = await context.params;
    if (action !== 'start' && action !== 'complete') return privateJson({ code: 'NOT_FOUND' }, 404);

    let raw: unknown;
    try {
        raw = await boundedJson(request);
    } catch {
        return privateJson({ code: 'INVALID_REQUEST' }, 400);
    }

    const input = action === 'start' ? startInput.safeParse(raw) : completeInput.safeParse(raw);
    if (!input.success) return privateJson({ code: 'INVALID_REQUEST' }, 400);

    try {
        if (action === 'start') {
            const backend = await authBackend('/api/web/owner/login/email/start', input.data);
            if (!backend.ok) {
                const failure = mapUpstreamFailure(backend.status);
                return privateJson({ code: failure.code }, failure.status);
            }
            const result = started.parse(await backend.json());
            // No email, bearer, API key or password in this browser response.
            return privateJson(result);
        }

        const backend = await authBackend('/api/web/owner/login/email/complete', input.data);
        if (!backend.ok) {
            const failure = mapUpstreamFailure(backend.status);
            return privateJson({ code: failure.code }, failure.status);
        }
        const session = ownerLoginResponse.parse(await backend.json());

        // Refuse to claim a successful credential switch if an old live principal
        // could not be revoked. This prevents a lingering agent/owner session.
        const oldOwner = request.cookies.get(OWNER_COOKIE)?.value;
        const oldAgent = request.cookies.get(AGENT_COOKIE)?.value;
        const revocations: Promise<Response>[] = [];
        if (oldOwner) revocations.push(authBackend('/api/web/owner/logout', {}, oldOwner));
        if (oldAgent) revocations.push(authBackend('/api/web/agent/logout', {}, oldAgent));
        const revoked = await Promise.allSettled(revocations);
        if (revoked.some((r) => r.status === 'rejected' || (r.status === 'fulfilled'
            && !r.value.ok && r.value.status !== 401 && r.value.status !== 404))) {
            return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
        }

        const response = privateJson({ authenticated: true });
        setSessionCookie(response, session.token, session.expiresAt);
        response.cookies.delete(AGENT_COOKIE);
        return response;
    } catch {
        // No backend response contents or secret values are disclosed/logged.
        return privateJson({ code: 'AUTH_UNAVAILABLE' }, 503);
    }
}
