import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';
import { ironbroProfileConstraints, ironbroProfileLengthValid } from '@iron-bro/db/safe';
import { boundedJson } from '../../auth/modal-otp/_lib/handler';
import { isOriginAuthorized } from '../../auth/modal-otp/_lib/protocol';
import {
    AGENT_COOKIE,
    OWNER_COOKIE,
    ownerLoginResponse,
    authBackend,
    authClientHeaders,
    setSessionCookie,
} from '../../auth/_lib/session';
import { revokeBeforeSessionSwitch } from '../../auth/_lib/replaceSession';
import {
    proofCookieName,
    registrationAccess,
    registrationBackend,
    registrationProof,
    registrationStatus,
} from '../_lib/registration';

export const runtime = 'nodejs';
const registrationCreate = z
    .object({
        alias: z
            .string()
            .trim()
            .toLowerCase()
            .regex(ironbroProfileConstraints.alias.regex),
        displayName: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName)),
        bio: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .optional(),
        email: z
            .email()
            .max(254)
            .transform((s) => s.trim().toLowerCase()),
        idempotencyKey: z.uuid(),
    })
    .strict();
const send = registrationAccess.extend({ email: z.email().max(254), idempotencyKey: z.uuid() });
const emailVerify = registrationAccess.extend({ code: z.string().regex(/^[0-9]{8}$/), idempotencyKey: z.uuid() });
const xVerify = registrationAccess.extend({ postId: z.string().regex(/^[0-9]{10,20}$/), idempotencyKey: z.uuid() });
const activate = registrationAccess.extend({
    password: z.string().max(password_Constraints.maxLength).refine(isValidNewPassword).optional(),
    // Same-form verified email is a browser password-manager hint ONLY, never used by backend.
    email: z.email().max(254).optional(),
});
const schemas: Record<string, z.ZodType> = {
    create: registrationCreate,
    status: registrationAccess,
    'email/send': send,
    'email/verify': emailVerify,
    'x/post': registrationAccess,
    'x/verify': xVerify,
    activate,
    ack: registrationAccess,
};
function secureJson(body: Record<string, unknown>, status = 200) {
    const response = NextResponse.json(body, { status });
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Vary', 'Cookie');
    return response;
}
function unavailableResponse() {
    const response = secureJson({ code: 'REGISTRATION_UNAVAILABLE' }, 503);
    response.headers.set('Retry-After', '5');
    return response;
}

/** Never log submitted email, proof, password, capability or upstream body. */
function unavailableReason(error: unknown) {
    if (error instanceof z.ZodError) return 'invalid-upstream-response';
    if (error instanceof Error && error.message === 'Private backend unavailable') return 'backend-configuration';
    if (error instanceof Error && error.name === 'TimeoutError') return 'upstream-timeout';
    if (error instanceof TypeError) return 'upstream-transport';
    return 'upstream-error';
}

function errorCode(raw: unknown): string {
    const parsed = z
        .object({ code: z.string().regex(/^[A-Z_]{3,48}$/) })
        .passthrough()
        .safeParse(raw);
    return parsed.success ? parsed.data.code : 'REGISTRATION_UNAVAILABLE';
}
export async function POST(request: NextRequest, context: { params: Promise<{ action: string[] }> }) {
    const host = request.headers.get('host');
    const expected = host ? request.nextUrl.protocol + '//' + host : request.nextUrl.origin;
    if (
        !isOriginAuthorized(
            request.headers.get('origin'),
            expected,
            request.headers.get('content-type'),
            request.headers.get('sec-fetch-site'),
        )
    )
        return secureJson({ code: 'FORBIDDEN' }, 403);
    const { action: segments } = await context.params;
    const action = segments.join('/');
    const schema = schemas[action];
    if (!schema) return secureJson({ code: 'NOT_FOUND' }, 404);
    let input: Record<string, unknown>;
    try {
        const parsed = schema.parse(await boundedJson(request));
        input = parsed as Record<string, unknown>;
    } catch {
        return secureJson({ code: 'INVALID_REQUEST' }, 400);
    }
    try {
        const id = typeof input.registrationId === 'string' ? input.registrationId : '';
        const proof = id ? request.cookies.get(proofCookieName(id))?.value : undefined;
        const verifiedProof = proof && registrationProof.safeParse(proof).success ? proof : undefined;
        if (['x/post', 'x/verify', 'activate', 'ack'].includes(action) && !verifiedProof)
            return secureJson({ code: 'EMAIL_PROOF_REQUIRED' }, 401);
        const withoutEmail = { ...input };
        if (action === 'activate') delete withoutEmail.email;
        const upstreamInput = {
            ...withoutEmail,
            ...(action !== 'create' && verifiedProof ? { proof: verifiedProof } : {}),
        };
        const upstream = await registrationBackend(
            action,
            upstreamInput,
            action === 'status' ? undefined : authClientHeaders(request),
        );
        if (!upstream.ok) {
            // Recoverable outages preserve the operation's idempotency key and
            // never expose internal backend errors to the registration UI.
            if (upstream.status >= 500) {
                console.warn('[registration] upstream unavailable', { action, status: upstream.status });
                return unavailableResponse();
            }
            const code = errorCode(await upstream.json().catch(() => null));
            return secureJson({ code }, upstream.status);
        }
        const data: unknown = await upstream.json();
        if (action === 'create') {
            const output = z
                .object({
                    registrationId: z.uuid(),
                    accessToken: registrationAccess.shape.accessToken,
                    activationUrl: z.url(),
                    expiresAt: z.iso.datetime(),
                })
                .strict()
                .parse(data);
            const target = new URL(output.activationUrl);
            if (
                target.origin !== expected ||
                target.pathname !== '/register/' + output.registrationId + '/' + output.accessToken ||
                target.search ||
                target.hash
            )
                throw new Error('Unexpected registration URL');
            // The first code is sent in the same action so manual sign-up does not
            // require a second email entry. A send outage still leaves a resumable draft.
            await registrationBackend(
                'email/send',
                {
                    registrationId: output.registrationId,
                    accessToken: output.accessToken,
                    email: String(input.email),
                    idempotencyKey: randomUUID(),
                },
                authClientHeaders(request),
            ).catch(() => null);
            return secureJson({ activationUrl: target.pathname, expiresAt: output.expiresAt });
        }
        if (action === 'status') return secureJson(registrationStatus.parse(data));
        if (action === 'email/verify') {
            const output = z
                .object({ verified: z.literal(true), proof: registrationProof })
                .strict()
                .parse(data);
            const next = secureJson({ verified: true });
            next.cookies.set(proofCookieName(id), output.proof, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 3600,
            });
            return next;
        }
        if (action === 'activate') {
            const output = z
                .object({
                    activated: z.literal(true),
                    ironbroId: z.uuid(),
                    apiKey: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/),
                    passwordAdded: z.boolean(),
                    session: ownerLoginResponse,
                })
                .strict()
                .parse(data);
            await revokeBeforeSessionSwitch(
                {
                    ownerToken: request.cookies.get(OWNER_COOKIE)?.value,
                    agentToken: request.cookies.get(AGENT_COOKIE)?.value,
                    nextToken: output.session.token,
                    nextScope: 'human',
                },
                authBackend,
            );
            const next = secureJson({
                activated: true,
                ironbroId: output.ironbroId,
                apiKey: output.apiKey,
                passwordAdded: output.passwordAdded,
            });
            setSessionCookie(next, OWNER_COOKIE, output.session.token, 7 * 24 * 60 * 60);
            next.cookies.delete(AGENT_COOKIE);
            return next;
        }
        if (action === 'ack') {
            const result = z
                .object({ acknowledged: z.literal(true) })
                .strict()
                .parse(data);
            const next = secureJson(result);
            next.cookies.delete(proofCookieName(id));
            return next;
        }
        if (action === 'email/send')
            return secureJson(
                z
                    .object({ sent: z.literal(true) })
                    .strict()
                    .parse(data),
            );
        if (action === 'x/post')
            return secureJson(
                z
                    .object({ postText: z.string().min(1).max(280) })
                    .strict()
                    .parse(data),
            );
        if (action === 'x/verify')
            return secureJson(
                z
                    .object({ verified: z.literal(true) })
                    .strict()
                    .parse(data),
            );
        return secureJson({ code: 'NOT_FOUND' }, 404);
    } catch (error) {
        // API keys, proof and session tokens are NEVER logged or sent to error telemetry.
        console.warn('[registration] request unavailable', { action, reason: unavailableReason(error) });
        return unavailableResponse();
    }
}
