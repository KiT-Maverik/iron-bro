import { type NextRequest, type NextResponse } from 'next/server';
import { AGENT_COOKIE, OWNER_COOKIE, authBackend, authClientHeaders } from '../../_lib/session';
import { handleModalOtp } from '../_lib/handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Modal JSON BFF reuses the canonical server-only owner/agent session client
 * from merged #248. Never bypass its signed client-budget attestation.
 */
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ action: string }> },
): Promise<NextResponse> {
    return handleModalOtp(request, context, {
        post: authBackend,
        clientHeaders: authClientHeaders,
        ownerCookie: OWNER_COOKIE,
        agentCookie: AGENT_COOKIE,
        secureCookie: process.env.NODE_ENV === 'production',
    });
}
