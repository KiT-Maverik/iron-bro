import { NextRequest, NextResponse } from 'next/server';
import { AGENT_COOKIE, OWNER_COOKIE, authBackend, privateRedirect, sameOriginForm } from '../_lib/session';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
    if (!sameOriginForm(request)) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    const human = request.cookies.get(OWNER_COOKIE)?.value;
    const agent = request.cookies.get(AGENT_COOKIE)?.value;
    const requests: Promise<unknown>[] = [];
    if (human) requests.push(authBackend('/api/web/owner/logout', {}, human));
    if (agent) requests.push(authBackend('/api/web/agent/logout', {}, agent));
    await Promise.allSettled(requests);
    const response = privateRedirect(request, '/login');
    response.cookies.delete(OWNER_COOKIE);
    response.cookies.delete(AGENT_COOKIE);
    return response;
}
