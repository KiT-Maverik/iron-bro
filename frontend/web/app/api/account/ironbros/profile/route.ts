import { NextRequest } from 'next/server';
import { OWNER_COOKIE, authBackend } from '../../../auth/_lib/session';
import { handleIronbroProfileUpdate } from '../../_lib/handler';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
    return handleIronbroProfileUpdate(request, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
