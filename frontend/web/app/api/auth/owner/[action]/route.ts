import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ownerSuperuserScopes } from '@iron-bro/db/safe';
import { qaOwnerToken } from '../../../../_lib/qaBackend';
import {
    createQaPreviewChallenge,
    createQaPreviewGrant,
    isQaReviewPreviewEnabled,
    qaPreviewChallengeCookie,
    qaPreviewChallengeScopes,
    qaPreviewGrantCookie,
} from '../../../../_lib/qaReviewPreview';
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
const passwordChange = z.object({ password: z.string().min(12).max(256).nullable() }).strict();
const scopeSelection = z.array(z.enum(ownerSuperuserScopes)).min(1).max(ownerSuperuserScopes.length).refine((value) => new Set(value).size === value.length);

/** Server-side only: this cookie is never readable by browser JavaScript. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    const token = request.cookies.get(OWNER_COOKIE)?.value ?? qaOwnerToken();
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
        // TEMPORARY PR #270: mock only the review UI's OTP step-up in Vercel Preview.
        // Validate the real human owner session; never issue or rotate a real capability.
        if (isQaReviewPreviewEnabled() && action.startsWith('stepup-')) {
            const owner = await authBackend('/api/web/owner/me', undefined, token);
            if (!owner.ok) return NextResponse.json(
                { code: owner.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'AUTH_UNAVAILABLE' },
                { status: owner.status === 401 ? 401 : 503 },
            );
            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax' as const,
                path: '/',
                maxAge: 300,
            };
            if (action === 'stepup-start') {
                const scopes = scopeSelection.parse(JSON.parse(form.get('scopes') ?? 'null') as unknown);
                const result = createQaPreviewChallenge(token, scopes);
                const response = NextResponse.json({
                    accepted: true,
                    challengeId: result.challengeId,
                    expiresAt: result.expiresAt,
                }, { headers: { 'Cache-Control': 'private, no-store' } });
                response.cookies.set(qaPreviewChallengeCookie, result.cookie, cookieOptions);
                return response;
            }
            if (action === 'stepup-complete') {
                const input = challenge.parse({ challengeId: form.get('challengeId'), code: form.get('code') });
                const scopes = qaPreviewChallengeScopes(
                    token, request.cookies.get(qaPreviewChallengeCookie)?.value, input.challengeId,
                );
                if (!scopes || input.code !== '12345678')
                    return NextResponse.json({ code: 'STEPUP_FAILED' }, { status: 401 });
                const response = NextResponse.json({ verified: true }, { headers: { 'Cache-Control': 'private, no-store' } });
                response.cookies.set(qaPreviewGrantCookie, createQaPreviewGrant(token, scopes), cookieOptions);
                response.cookies.delete(qaPreviewChallengeCookie);
                return response;
            }
            if (action === 'stepup-revoke') {
                if (form.size) return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
                const response = NextResponse.json({ revoked: true }, { headers: { 'Cache-Control': 'private, no-store' } });
                response.cookies.delete(qaPreviewChallengeCookie);
                response.cookies.delete(qaPreviewGrantCookie);
                return response;
            }
        }
        if (action === 'stepup-start') {
            let untrusted: unknown;
            try {
                untrusted = JSON.parse(form.get('scopes') ?? 'null') as unknown;
            } catch {
                return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
            }
            const scopes = scopeSelection.parse(untrusted);
            const result = await authBackend('/api/web/owner/stepup/start', { scopes }, token);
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
            const value = form.get('password');
            // Removing a password must be a deliberate explicit request, never an omitted field.
            const remove = form.get('removePassword') === 'true';
            const parsed = passwordChange.parse({ password: remove ? null : value });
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
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });
    } catch (error) {
        return NextResponse.json(
            { code: error instanceof z.ZodError ? 'INVALID_ARGUMENTS' : 'AUTH_UNAVAILABLE' },
            { status: error instanceof z.ZodError ? 400 : 503 },
        );
    }
}
