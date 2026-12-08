import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';
const schema = z
    .object({
        claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/),
        email: z.email().max(254),
    })
    .strict();

/** Same-origin form, server-to-server backend only; never disclose private service key to a browser. */
export async function POST(request: NextRequest) {
    if (
        request.headers.get('origin') !== request.nextUrl.origin ||
        Number(request.headers.get('content-length') ?? 0) > 4096
    )
        return new Response('Forbidden', { status: 403 });
    const form = await request.formData().catch(() => null);
    const result = schema.safeParse({ claimToken: form?.get('claimToken'), email: form?.get('email') });
    if (!result.success) return new Response('Invalid input', { status: 400 });
    const back = (error: boolean) =>
        NextResponse.redirect(
            new URL(
                '/claim/' + encodeURIComponent(result.data.claimToken) + (error ? '?error=1' : '/verify'),
                request.nextUrl.origin,
            ),
            303,
        );
    try {
        const host = process.env.IRON_BRO_BACKEND_URL;
        const secret = process.env.IRON_BRO_INTERNAL_API_KEY;
        if (!host || !secret) return back(true);
        const response = await fetch(new URL('/api/mcp/auth/claim/start', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify(result.data),
            signal: AbortSignal.timeout(8000),
        });
        return back(!response.ok);
    } catch {
        return back(true);
    }
}
