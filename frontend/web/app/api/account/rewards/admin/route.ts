import { NextRequest } from 'next/server';
import { readRewards } from '../_lib/handler';
export const runtime = 'nodejs';
export async function GET(req: NextRequest) {
    return readRewards(req, true);
}
