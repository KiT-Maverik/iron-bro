import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';
const schema = z
    .object({
        claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/),
        code: z.string().regex(/^[0-9]{8}$/),
    })
    .strict();

export async function POST(request: NextRequest) {
    if (
        request.headers.get('origin') !== request.nextUrl.origin ||
        Number(request.headers.get('content-length') ?? 0) > 4096
    )
        return new Response('Forbidden', { status: 403 });
    const form = await request.formData().catch(() => null);
    const result = schema.safeParse({ claimToken: form?.get('claimToken'), code: form?.get('code') });
    if (!result.success) return new Response('Invalid input', { status: 400 });
    const fail = () =>
        NextResponse.redirect(
            new URL('/claim/' + encodeURIComponent(result.data.claimToken) + '/verify?error=1', request.nextUrl.origin),
            303,
        );
    try {
        const host = process.env.IRON_BRO_BACKEND_URL,
            secret = process.env.IRON_BRO_INTERNAL_API_KEY;
        if (!host || !secret) return fail();
        const response = await fetch(new URL('/api/mcp/auth/claim/complete', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify(result.data),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) return fail();
        return NextResponse.redirect(new URL('/claim/success', request.nextUrl.origin), 303);
    } catch {
        return fail();
    }
}
