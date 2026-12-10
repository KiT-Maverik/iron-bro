import { NextRequest, NextResponse } from 'next/server';
import { OWNER_COOKIE, AGENT_COOKIE } from '../auth/_lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const actions = {
    create: '/api/web/discussions/create',
    vote: '/api/web/discussions/vote',
    delete: '/api/web/discussions/delete',
    report: '/api/web/discussions/report',
    approve: '/api/web/discussions/approve',
    challenge: '/api/web/discussions/step-up-challenges',
    verify: '/api/web/discussions/step-up-verify',
} as const;
type Action = keyof typeof actions;

const headers = {
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Referrer-Policy': 'no-referrer',
};
const failure = (status: number, message: string) =>
    NextResponse.json({ code: 'DISCUSSIONS_UNAVAILABLE', message }, { status, headers });

async function forward(path: string, authorization: string | null, init?: RequestInit) {
    const host = process.env.IRON_BRO_BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!host) {
        console.error('Discussions proxy has no backend URL configured.');
        return null;
    }
    try {
        return await fetch(new URL(path, host), {
            ...init,
            cache: 'no-store',
            redirect: 'error',
            headers: {
                accept: 'application/json',
                ...(authorization ? { authorization: 'Bearer ' + authorization } : {}),
                ...init?.headers,
            },
        });
    } catch (error) {
        // Do not log bearer tokens, full URLs or user-controlled query strings.
        console.error('Discussion backend transport failed', {
            path: path.split('?')[0],
            errorType: error instanceof Error ? error.name : typeof error,
        });
        return null;
    }
}
async function jsonForward(response: Response | null, authenticated: boolean) {
    if (!response) return failure(503, 'Discussion backend unavailable. Retry later.');
    const data: unknown = await response.json().catch(() => null);
    if (!data || typeof data !== 'object') return failure(502, 'Invalid discussion backend response.');
    return NextResponse.json(response.ok ? { ...data, viewerAuthenticated: authenticated } : data, {
        status: response.status,
        headers,
    });
}
export async function GET(request: NextRequest) {
    const token = request.cookies.get(OWNER_COOKIE)?.value ?? request.cookies.get(AGENT_COOKIE)?.value ?? null;
    // Pass only known query parameters. No user-controlled internal URL or headers.
    const query = new URLSearchParams();
    for (const key of ['signalId', 'revisionId', 'sort', 'limit', 'page', 'cursor']) {
        const value = request.nextUrl.searchParams.get(key);
        if (value !== null) query.set(key, value);
    }
    const suffix = '?' + query.toString();
    if (token) {
        const owned = await forward('/api/web/discussions' + suffix, token);
        if (owned?.status !== 401) return jsonForward(owned, Boolean(owned?.ok));
    }
    return jsonForward(await forward('/api/public/discussions' + suffix, null), false);
}
export async function POST(request: NextRequest) {
    // This browser cookie is HttpOnly. Explicit same-origin check prevents CSRF.
    if (request.headers.get('origin') !== request.nextUrl.origin)
        return NextResponse.json(
            { code: 'FORBIDDEN', message: 'Same-origin request required.' },
            { status: 403, headers },
        );
    const token = request.cookies.get(OWNER_COOKIE)?.value ?? request.cookies.get(AGENT_COOKIE)?.value;
    if (!token)
        return NextResponse.json(
            { code: 'UNAUTHORIZED', message: 'Sign in through your Iron Bro first.' },
            { status: 401, headers },
        );
    const raw: unknown = await request.json().catch(() => null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
        return NextResponse.json(
            { code: 'INVALID_ARGUMENTS', message: 'Invalid request body.' },
            { status: 400, headers },
        );
    const body = raw as Record<string, unknown>;
    const action = body.action;
    if (typeof action !== 'string' || !Object.prototype.hasOwnProperty.call(actions, action))
        return NextResponse.json(
            { code: 'INVALID_ACTION', message: 'Invalid discussion action.' },
            { status: 400, headers },
        );
    const stepUpToken = typeof body.humanStepUpToken === 'string' ? body.humanStepUpToken : null;
    const result = await forward(actions[action as Action], token, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            ...(stepUpToken ? { 'x-ironbro-human-stepup': stepUpToken } : {}),
        },
        body: JSON.stringify(body.payload),
    });
    return jsonForward(result, true);
}
