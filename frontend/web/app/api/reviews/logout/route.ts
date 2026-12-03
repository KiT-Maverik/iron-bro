import { NextRequest, NextResponse } from 'next/server';

const COOKIE = 'ironbro_review_session';
export async function POST(request: NextRequest) {
    const origin = request.headers.get('origin');
    if (origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const token = request.cookies.get(COOKIE)?.value;
    if (token && process.env.IRON_BRO_BACKEND_URL) {
        try {
            await fetch(new URL('/api/web/auth/logout', process.env.IRON_BRO_BACKEND_URL), {
                method: 'POST',
                headers: { authorization: `Bearer ${token}` },
                cache: 'no-store',
                redirect: 'error',
            });
        } catch {
            /* Local session is still removed; backend token expires independently. */
        }
    }
    const response = NextResponse.redirect(new URL('/reviews/login', request.url), 303);
    response.cookies.delete(COOKIE);
    response.headers.set('Cache-Control', 'no-store');
    return response;
}
