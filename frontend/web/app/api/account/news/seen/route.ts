import { NextRequest, NextResponse } from 'next/server';
import { NewsSeen_Request_Schema, NewsSeen_Response_Schema } from '@iron-bro/contracts/api';
import { OWNER_COOKIE, authBackend, parseBoundedForm, sameOriginForm, AuthBodyError } from '../../../auth/_lib/session';

export const runtime = 'nodejs';

const headers = {
    'Cache-Control': 'private, no-store',
    Pragma: 'no-cache',
    Vary: 'Cookie',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
};
const fail = (code: string, status: number) => NextResponse.json({ code }, { status, headers });

export async function POST(request: NextRequest) {
    if (!sameOriginForm(request)) return fail('FORBIDDEN', 403);
    const token = request.cookies.get(OWNER_COOKIE)?.value;
    if (!token) return fail('HUMAN_OWNER_REQUIRED', 401);
    let payload: { lastSeenNewsId: number };
    try {
        const form = await parseBoundedForm(request);
        const raw = form.get('lastSeenNewsId');
        if (!raw || !/^(0|[1-9]\\d*)$/.test(raw)) return fail('INVALID_ARGUMENTS', 400);
        payload = NewsSeen_Request_Schema.parse({ lastSeenNewsId: Number(raw) });
    } catch (error) {
        return fail('INVALID_ARGUMENTS', error instanceof AuthBodyError ? error.status : 400);
    }
    try {
        const response = await authBackend('/api/web/owner/news/seen', payload, token);
        if (!response.ok) return fail(response.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'ACCOUNT_UNAVAILABLE',
            response.status === 401 ? 401 : 503);
        const result: unknown = await response.json();
        return NextResponse.json(NewsSeen_Response_Schema.parse(result), { headers });
    } catch {
        return fail('ACCOUNT_UNAVAILABLE', 503);
    }
}
