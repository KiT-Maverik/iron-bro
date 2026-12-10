import { NextRequest, NextResponse } from 'next/server';
import {
    AGENT_COOKIE,
    OWNER_COOKIE,
    AuthBodyError,
    authBackend,
    parseBoundedForm,
    privateRedirect,
    sameOriginForm,
} from '../_lib/session';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    try {
        await parseBoundedForm(request);
    } catch (error) {
        return NextResponse.json(
            { code: 'INVALID_FORM' },
            { status: error instanceof AuthBodyError ? error.status : 400 },
        );
    }
    const human = request.cookies.get(OWNER_COOKIE)?.value;
    const agent = request.cookies.get(AGENT_COOKIE)?.value;
    const requests: Promise<Response>[] = [];
    if (human) requests.push(authBackend('/api/web/owner/logout', {}, human));
    if (agent) requests.push(authBackend('/api/web/agent/logout', {}, agent));
    const results = await Promise.allSettled(requests);
    // Do not claim sign-out if the backend failed to revoke a still-live token.
    if (results.some((result) => result.status !== 'fulfilled' || !result.value.ok))
        return NextResponse.json(
            { code: 'SIGN_OUT_RETRY', message: 'Could not revoke session; please retry' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
    const response = privateRedirect(request, '/?openLoginModal=true');
    response.cookies.delete(OWNER_COOKIE);
    response.cookies.delete(AGENT_COOKIE);
    return response;
}
