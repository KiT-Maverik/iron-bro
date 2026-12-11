import { OWNER_COOKIE, authBackend } from '../../../../auth/_lib/session';
import { NextRequest } from 'next/server';
import { mutateRewards } from '../../_lib/handler';
export const runtime = 'nodejs';
export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
    const { action } = await ctx.params;
    return mutateRewards(req, action, true, { ownerCookie: OWNER_COOKIE, backend: authBackend });
}
