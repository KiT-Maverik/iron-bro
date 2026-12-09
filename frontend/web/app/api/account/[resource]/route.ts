import { NextRequest } from 'next/server';
import { OWNER_COOKIE, authBackend } from '../../auth/_lib/session';
import { handleAccountRead } from '../_lib/handler';

export const runtime = 'nodejs';
export async function GET(request: NextRequest, context: { params: Promise<{ resource: string }> }) {
    return handleAccountRead(request, context, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
