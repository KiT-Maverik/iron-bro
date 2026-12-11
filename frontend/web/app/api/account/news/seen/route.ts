import { NextRequest } from 'next/server';
import { OWNER_COOKIE, authBackend } from '../../../auth/_lib/session';
import { handleNewsSeen } from '../../_lib/handler';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
    return handleNewsSeen(request, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
