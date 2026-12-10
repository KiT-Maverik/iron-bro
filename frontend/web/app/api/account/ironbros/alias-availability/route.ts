import { NextRequest } from 'next/server';
import { OWNER_COOKIE, authBackend } from '../../../auth/_lib/session';
import { handleIronbroAliasAvailability } from '../../_lib/handler';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    return handleIronbroAliasAvailability(request, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
