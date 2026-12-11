import { NextRequest } from 'next/server';
import { OWNER_COOKIE, authBackend } from '../../../auth/_lib/session';
import { handleAccountMutation } from '../../_lib/handler';

export const runtime = 'nodejs';
export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
    return handleAccountMutation(request, context, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
