import { NextRequest, NextResponse } from 'next/server';

const COOKIE = 'ironbro_review_session';
const CODE_PATTERN = /^iblogin_[a-f0-9]{64}$/;
export async function POST(request: NextRequest) {
    // Same-origin form only. Codes never appear in URLs, cookies or logs.
    const origin = request.headers.get('origin');
    if (origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const code = (await request.formData()).get('code');
    const back = (kind: string) => NextResponse.redirect(new URL(`/reviews/login?error=${kind}`, request.url), 303);
    if (typeof code !== 'string' || !CODE_PATTERN.test(code)) return back('invalid');
    const base = process.env.IRON_BRO_BACKEND_URL;
    if (!base) return back('unavailable');
    try {
        const result = await fetch(new URL('/api/web/auth/exchange', base), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ code }),
            cache: 'no-store',
            redirect: 'error',
        });
        if (!result.ok) return back('invalid');
        const payload = (await result.json()) as { token?: string; expiresAt?: string };
        if (!payload.token || !/^ibweb_[a-f0-9]{64}$/.test(payload.token)) return back('unavailable');
        const next = NextResponse.redirect(new URL('/reviews', request.url), 303);
        next.cookies.set(COOKIE, payload.token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: 7 * 24 * 60 * 60,
        });
        next.headers.set('Cache-Control', 'no-store');
        return next;
    } catch {
        return back('unavailable');
    }
}
