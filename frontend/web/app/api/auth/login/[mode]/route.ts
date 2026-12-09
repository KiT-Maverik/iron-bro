import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
    AGENT_COOKIE, OWNER_COOKIE, agentLoginResponse, authBackend,
    ownerLoginResponse, privateRedirect, sameOriginForm, setSessionCookie,
} from '../../_lib/session';

export const runtime = 'nodejs';
const email = z.email().max(254).transform((s) => s.trim().toLowerCase());
const otp = z.object({
    challengeId: z.uuid(), code: z.string().regex(/^[0-9]{8}$/),
}).strict();
const start = z.object({ email }).strict();
const password = z.object({ email, password: z.string().min(1).max(256) }).strict();
const agentKey = z.object({ key: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) }).strict();

export async function POST(request: NextRequest, context: { params: Promise<{ mode: string }> }) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    const { mode } = await context.params;
    const form = await request.formData().catch(() => null);
    if (!form) return privateRedirect(request, '/login?error=invalid');
    const back = (error: string, challenge?: string) => privateRedirect(request,
        '/login?error=' + error + (challenge ? '&challenge=' + encodeURIComponent(challenge) : ''));
    try {
        if (mode === 'email-start') {
            const parsed = start.parse({ email: form.get('email') });
            const result = await authBackend('/api/web/owner/login/email/start', parsed);
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'unavailable');
            const output = z.object({
                accepted: z.literal(true), challengeId: z.uuid(), expiresAt: z.iso.datetime(),
            }).strict().parse(await result.json());
            return privateRedirect(request, '/login?challenge=' + output.challengeId);
        }
        if (mode === 'email-complete') {
            const parsed = otp.parse({ challengeId: form.get('challengeId'), code: form.get('code') });
            const result = await authBackend('/api/web/owner/login/email/complete', parsed);
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'invalid', parsed.challengeId);
            const output = ownerLoginResponse.parse(await result.json());
            const old = request.cookies.get(OWNER_COOKIE)?.value;
            if (old) await authBackend('/api/web/owner/logout', {}, old).catch(() => null);
            const next = privateRedirect(request, '/login');
            setSessionCookie(next, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            const oldAgent = request.cookies.get(AGENT_COOKIE)?.value;
            if (oldAgent) await authBackend('/api/web/agent/logout', {}, oldAgent).catch(() => null);
            next.cookies.delete(AGENT_COOKIE);
            return next;
        }
        if (mode === 'password') {
            const parsed = password.parse({ email: form.get('email'), password: form.get('password') });
            const result = await authBackend('/api/web/owner/login/password', parsed);
            if (!result.ok) return back(result.status === 429 ? 'rate' : 'invalid');
            const output = ownerLoginResponse.parse(await result.json());
            const next = privateRedirect(request, '/login');
            setSessionCookie(next, OWNER_COOKIE, output.token, 7 * 24 * 60 * 60);
            const oldAgent = request.cookies.get(AGENT_COOKIE)?.value;
            if (oldAgent) await authBackend('/api/web/agent/logout', {}, oldAgent).catch(() => null);
            next.cookies.delete(AGENT_COOKIE);
            return next;
        }
        if (mode === 'agent') {
            const parsed = agentKey.parse({ key: form.get('key') });
            const result = await authBackend('/api/web/agent/login', parsed);
            if (!result.ok) return back('invalid');
            const output = agentLoginResponse.parse(await result.json());
            const old = request.cookies.get(AGENT_COOKIE)?.value;
            if (old) await authBackend('/api/web/agent/logout', {}, old).catch(() => null);
            const next = privateRedirect(request, '/my-ironbro');
            setSessionCookie(next, AGENT_COOKIE, output.token, 24 * 60 * 60);
            const oldHuman = request.cookies.get(OWNER_COOKIE)?.value;
            if (oldHuman) await authBackend('/api/web/owner/logout', {}, oldHuman).catch(() => null);
            next.cookies.delete(OWNER_COOKIE);
            return next;
        }
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });
    } catch (error) {
        if (error instanceof z.ZodError) return back('invalid');
        return back('unavailable');
    }
}
