import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { OWNER_COOKIE, authBackend } from '../../auth/_lib/session';

export const runtime = 'nodejs';
const uuid = z.uuid();
const resourceNames = new Set(['ironbros', 'reviews', 'keys']);
const querySchema = z.object({ ironbroId: uuid.optional(), cursor: uuid.optional() }).strict();
const privateHeaders = {
    'Cache-Control': 'private, no-store',
    Pragma: 'no-cache',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'X-Content-Type-Options': 'nosniff',
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
    const { resource } = await params;
    if (!resourceNames.has(resource))
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404, headers: privateHeaders });
    const token = request.cookies.get(OWNER_COOKIE)?.value;
    if (!token) return NextResponse.json({ code: 'HUMAN_OWNER_REQUIRED' }, { status: 401, headers: privateHeaders });
    const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
    const input = querySchema.safeParse(raw);
    if (!input.success || (resource !== 'reviews' && input.data.cursor))
        return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400, headers: privateHeaders });
    const query = new URLSearchParams(input.data as Record<string, string>);
    try {
        const response = await authBackend(
            '/api/web/owner/' + resource + (query.size ? '?' + query.toString() : ''),
            undefined,
            token,
        );
        if (!response.ok)
            return NextResponse.json(
                { code: response.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'ACCOUNT_UNAVAILABLE' },
                { status: response.status, headers: privateHeaders },
            );
        return NextResponse.json(await response.json(), { headers: privateHeaders });
    } catch {
        return NextResponse.json({ code: 'ACCOUNT_UNAVAILABLE' }, { status: 503, headers: privateHeaders });
    }
}
