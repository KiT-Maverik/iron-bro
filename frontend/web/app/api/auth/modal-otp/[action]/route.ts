import { type NextRequest, type NextResponse } from 'next/server';
import { AGENT_COOKIE, OWNER_COOKIE, authBackend } from '../_lib/adapter.server';
import { handleModalOtp } from '../_lib/handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Same-origin JSON facade over #248's backend OTP endpoints; the canonical
 * native HTML form/303 login routes remain unchanged.
 */
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ action: string }> },
): Promise<NextResponse> {
    return handleModalOtp(request, context, {
        post: authBackend,
        ownerCookie: OWNER_COOKIE,
        agentCookie: AGENT_COOKIE,
        secureCookie: process.env.NODE_ENV === 'production',
    });
}
