import { z } from 'zod';

/**
 * Transport-independent #248 OTP protocol. The route owns Origin and cookies;
 * this module owns strict inputs, upstream response validation and session
 * switch semantics. No session token is ever part of the browser JSON body.
 */
const email = z
    .email()
    .max(254)
    .transform((s) => s.trim().toLowerCase());
const start = z.object({ email }).strict();
const complete = z
    .object({
        challengeId: z.uuid(),
        code: z.string().regex(/^[0-9]{8}$/),
    })
    .strict();
const started = z
    .object({
        accepted: z.literal(true),
        challengeId: z.uuid(),
        expiresAt: z.iso.datetime(),
    })
    .strict();
const ownerSession = z
    .object({
        token: z.string().regex(/^ibh_[A-Za-z0-9_-]{43}$/),
        scope: z.literal('human'),
        expiresAt: z.iso.datetime(),
    })
    .strict();

export type ModalOtpAction = 'start' | 'complete';
export type AuthPost = (path: string, body: unknown, token?: string) => Promise<Response>;

export type ModalOtpResult = {
    status: number;
    body: Record<string, unknown>;
    session?: { token: string; expiresAt: string };
    clearAgent?: boolean;
};

export function isOriginAuthorized(
    requestOrigin: string | null,
    siteOrigin: string,
    contentType: string | null,
    fetchSite: string | null,
): boolean {
    return (
        requestOrigin === siteOrigin &&
        contentType?.split(';')[0]?.trim().toLowerCase() === 'application/json' &&
        !['cross-site', 'same-site'].includes(fetchSite ?? '')
    );
}

function failure(status: number): ModalOtpResult {
    if (status === 429) return { status: 429, body: { code: 'RATE_LIMITED' } };
    if ([400, 401, 404, 410, 422].includes(status)) return { status: 422, body: { code: 'INVALID_OR_EXPIRED_CODE' } };
    return { status: 503, body: { code: 'AUTH_UNAVAILABLE' } };
}

export async function runModalOtp(
    action: ModalOtpAction,
    raw: unknown,
    post: AuthPost,
    previous: { owner?: string; agent?: string } = {},
): Promise<ModalOtpResult> {
    const parsed = action === 'start' ? start.safeParse(raw) : complete.safeParse(raw);
    if (!parsed.success) return { status: 400, body: { code: 'INVALID_REQUEST' } };

    if (action === 'start') {
        const response = await post('/api/web/owner/login/email/start', parsed.data);
        if (!response.ok) return failure(response.status);
        const value = started.parse(await response.json());
        return { status: 200, body: value };
    }

    const response = await post('/api/web/owner/login/email/complete', parsed.data);
    if (!response.ok) return failure(response.status);
    const session = ownerSession.parse(await response.json());

    // Fail a credential switch when old active sessions cannot be revoked.
    // #248's canonical BFF helper supplies the same revocation endpoints.
    const revocations: Promise<Response>[] = [];
    if (previous.owner) revocations.push(post('/api/web/owner/logout', {}, previous.owner));
    if (previous.agent) revocations.push(post('/api/web/agent/logout', {}, previous.agent));
    const revoked = await Promise.allSettled(revocations);
    if (
        revoked.some(
            (r) =>
                r.status === 'rejected' ||
                (r.status === 'fulfilled' && !r.value.ok && ![401, 404].includes(r.value.status)),
        )
    )
        return { status: 503, body: { code: 'AUTH_UNAVAILABLE' } };

    return {
        status: 200,
        body: { authenticated: true },
        session: { token: session.token, expiresAt: session.expiresAt },
        clearAgent: true,
    };
}
