import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
    AGENT_COOKIE,
    OWNER_COOKIE,
    AuthBodyError,
    authClientHeaders,
    agentLoginResponse,
    authBackend,
    ownerLoginResponse,
    parseBoundedForm,
    privateRedirect,
    sameOriginForm,
    setSessionCookie,
} from '../../_lib/session';
import { revokeBeforeSessionSwitch } from '../../_lib/replaceSession';

export const runtime = 'nodejs';
const email = z
    .email()
    .max(254)
    .transform((s) => s.trim().toLowerCase());
const otp = z
    .object({
        challengeId: z.uuid(),
        code: z.string().regex(/^[0-9]{8}$/),
    })
    .strict();
const start = z.object({ email }).strict();
const password = z.object({ email, password: z.string().min(1).max(256) }).strict();
const agentKey = z.object({ key: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) }).strict();

export async function POST(request: NextRequest, context: { params: Promise<{ mode: string }> }) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    const { mode } = await context.params;
    let form: URLSearchParams;
    try {
        form = await parseBoundedForm(request);
    } catch (error) {
        return NextResponse.json(
            { code: 'INVALID_FORM' },
            { status: error instanceof AuthBodyError ? error.status : 400 },
        );
    }
    const back = (error: string, challenge?: string) =>
        privateRedirect(
            request,
            '/login?error=' + error + (challenge ? '&challenge=' + encodeURIComponent(challenge) : ''),
        );
    try {
        if (mode === 'email-start') {
            const parsed = start.parse({ email: form.get('email') });
            const result = await authBackend(
                '/api/web/owner/login/email/start',
                parsed,
                undefined,
                authClientHeaders(request),
            );
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'unavailable');
            const output = z
                .object({
                    accepted: z.literal(true),
                    challengeId: z.uuid(),
                    expiresAt: z.iso.datetime(),
                })
                .strict()
                .parse(await result.json());
            return privateRedirect(request, '/login?challenge=' + output.challengeId);
        }
        if (mode === 'email-complete') {
            const parsed = otp.parse({ challengeId: form.get('challengeId'), code: form.get('code') });
            const result = await authBackend(
                '/api/web/owner/login/email/complete',
                parsed,
                undefined,
                authClientHeaders(request),
            );
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'invalid', parsed.challengeId);
            const output = ownerLoginResponse.parse(await result.json());
            await revokeBeforeSessionSwitch(
                {
                    ownerToken: request.cookies.get(OWNER_COOKIE)?.value,
                    agentToken: request.cookies.get(AGENT_COOKIE)?.value,
                    nextScope: 'human',
                    nextToken: output.token,
                },
                authBackend,
            );
            const next = privateRedirect(request, '/login');
            setSessionCookie(next, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            next.cookies.delete(AGENT_COOKIE);
            return next;
        }
        if (mode === 'password') {
            const parsed = password.parse({ email: form.get('email'), password: form.get('password') });
            const result = await authBackend(
                '/api/web/owner/login/password',
                parsed,
                undefined,
                authClientHeaders(request),
            );
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'invalid');
            const output = ownerLoginResponse.parse(await result.json());
            await revokeBeforeSessionSwitch(
                {
                    ownerToken: request.cookies.get(OWNER_COOKIE)?.value,
                    agentToken: request.cookies.get(AGENT_COOKIE)?.value,
                    nextScope: 'human',
                    nextToken: output.token,
                },
                authBackend,
            );
            const next = privateRedirect(request, '/login');
            setSessionCookie(next, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            next.cookies.delete(AGENT_COOKIE);
            return next;
        }
        if (mode === 'agent') {
            const parsed = agentKey.parse({ key: form.get('key') });
            const result = await authBackend('/api/web/agent/login', parsed, undefined, authClientHeaders(request));
            if (!result.ok) return back('invalid');
            const output = agentLoginResponse.parse(await result.json());
            await revokeBeforeSessionSwitch(
                {
                    ownerToken: request.cookies.get(OWNER_COOKIE)?.value,
                    agentToken: request.cookies.get(AGENT_COOKIE)?.value,
                    nextScope: 'agent',
                    nextToken: output.token,
                },
                authBackend,
            );
            const next = privateRedirect(request, '/my-ironbro');
            setSessionCookie(next, AGENT_COOKIE, output.token, 24 * 60 * 60);
            next.cookies.delete(OWNER_COOKIE);
            return next;
        }
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });
    } catch (error) {
        if (error instanceof z.ZodError) return back('invalid');
        return back('unavailable');
    }
}
