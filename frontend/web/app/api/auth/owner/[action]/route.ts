import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';
import { ownerSuperuserScopes } from '@iron-bro/db/safe';
import {
    OWNER_COOKIE,
    AuthBodyError,
    authBackend,
    ownerLoginResponse,
    parseBoundedForm,
    privateRedirect,
    sameOriginForm,
    setSessionCookie,
} from '../../_lib/session';

export const runtime = 'nodejs';
const challenge = z.object({ challengeId: z.uuid(), code: z.string().regex(/^[0-9]{8}$/) }).strict();
const passwordChange = z
    .object({
        oldPassword: z.string().max(password_Constraints.maxLength),
        password: z.string().max(password_Constraints.maxLength).refine(isValidNewPassword),
    })
    .strict();
const emailAddress = z
    .email()
    .max(254)
    .transform((value) => value.trim().toLowerCase());
const emailStart = z.object({ email: emailAddress }).strict();
const emailComplete = emailStart.extend({ challengeId: z.uuid(), code: z.string().regex(/^[0-9]{8}$/) }).strict();
const scopeSelection = z
    .array(z.enum(ownerSuperuserScopes))
    .min(1)
    .max(ownerSuperuserScopes.length)
    .refine((value) => new Set(value).size === value.length);

/** Server-side only: this cookie is never readable by browser JavaScript. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    const token = request.cookies.get(OWNER_COOKIE)?.value;
    if (!token) return privateRedirect(request, '/?openLoginModal=true');
    const { action } = await params;
    let form: URLSearchParams;
    try {
        form = await parseBoundedForm(request);
    } catch (error) {
        return NextResponse.json(
            { code: 'INVALID_FORM' },
            { status: error instanceof AuthBodyError ? error.status : 400 },
        );
    }
    try {
        if (action === 'stepup-start') {
            let untrusted: unknown;
            try {
                untrusted = JSON.parse(form.get('scopes') ?? 'null') as unknown;
            } catch {
                return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
            }
            const scopes = scopeSelection.parse(untrusted);
            const singleUse = z
                .enum(['true', 'false'])
                .transform((value) => value === 'true')
                .parse(form.get('singleUse') ?? 'false');
            const result = await authBackend('/api/web/owner/stepup/start', { scopes, singleUse }, token);
            if (!result.ok) return NextResponse.json({ code: 'STEPUP_UNAVAILABLE' }, { status: result.status });
            // The challenge identifier is not a capability or secret; return it for the next form.
            return NextResponse.json(
                z
                    .object({
                        accepted: z.literal(true),
                        challengeId: z.uuid(),
                        expiresAt: z.iso.datetime(),
                    })
                    .parse(await result.json()),
                { headers: { 'Cache-Control': 'no-store' } },
            );
        }
        if (action === 'stepup-complete') {
            const input = challenge.parse({ challengeId: form.get('challengeId'), code: form.get('code') });
            const result = await authBackend('/api/web/owner/stepup/complete', input, token);
            if (!result.ok) return NextResponse.json({ code: 'STEPUP_FAILED' }, { status: 401 });
            const output = ownerLoginResponse.parse(await result.json());
            const response = NextResponse.json({ verified: true }, { headers: { 'Cache-Control': 'no-store' } });
            setSessionCookie(response, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            return response;
        }
        if (action === 'stepup-revoke') {
            if (form.size) return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
            const result = await authBackend('/api/web/owner/stepup/revoke', {}, token);
            if (!result.ok) return NextResponse.json({ code: 'STEPUP_REVOKE_FAILED' }, { status: result.status });
            const output = ownerLoginResponse.parse(await result.json());
            const response = NextResponse.json({ revoked: true }, { headers: { 'Cache-Control': 'no-store' } });
            setSessionCookie(response, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            return response;
        }
        if (action === 'password') {
            const parsed = passwordChange.parse(Object.fromEntries(form));
            const result = await authBackend('/api/web/owner/password', parsed, token);
            if (!result.ok) {
                return NextResponse.json(
                    { code: result.status === 403 ? 'OWNER_STEPUP_REQUIRED' : 'PASSWORD_REJECTED' },
                    { status: result.status },
                );
            }
            const output = ownerLoginResponse.parse(await result.json());
            const response = NextResponse.json({ updated: true }, { headers: { 'Cache-Control': 'no-store' } });
            setSessionCookie(response, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            return response;
        }
        if (action === 'email-start') {
            const payload = emailStart.parse(Object.fromEntries(form));
            const result = await authBackend('/api/web/owner/email/start', payload, token);
            if (!result.ok)
                return NextResponse.json(
                    {
                        code:
                            result.status === 403
                                ? 'OWNER_STEPUP_REQUIRED'
                                : result.status === 409
                                  ? 'EMAIL_UNAVAILABLE'
                                  : 'EMAIL_VERIFICATION_UNAVAILABLE',
                    },
                    { status: result.status },
                );
            return NextResponse.json(
                z
                    .object({ accepted: z.literal(true), challengeId: z.uuid(), expiresAt: z.iso.datetime() })
                    .parse(await result.json()),
                { headers: { 'Cache-Control': 'no-store' } },
            );
        }
        if (action === 'email-complete') {
            const payload = emailComplete.parse(Object.fromEntries(form));
            const result = await authBackend('/api/web/owner/email/complete', payload, token);
            if (!result.ok)
                return NextResponse.json(
                    {
                        code:
                            result.status === 403
                                ? 'OWNER_STEPUP_REQUIRED'
                                : result.status === 409
                                  ? 'EMAIL_UNAVAILABLE'
                                  : 'EMAIL_VERIFICATION_FAILED',
                    },
                    { status: result.status },
                );
            const output = ownerLoginResponse.parse(await result.json());
            const response = NextResponse.json({ updated: true }, { headers: { 'Cache-Control': 'no-store' } });
            setSessionCookie(response, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            return response;
        }
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });
    } catch (error) {
        return NextResponse.json(
            { code: error instanceof z.ZodError ? 'INVALID_ARGUMENTS' : 'AUTH_UNAVAILABLE' },
            { status: error instanceof z.ZodError ? 400 : 503 },
        );
    }
}
