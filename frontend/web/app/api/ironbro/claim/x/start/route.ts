import { claimProofCookieName } from '../../_lib/proofCookie';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';
const schema = z.object({ claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/) }).strict();

export async function POST(request: NextRequest) {
    if (
        request.headers.get('origin') !== request.nextUrl.origin ||
        Number(request.headers.get('content-length') ?? 0) > 4096
    )
        return new Response('Forbidden', { status: 403 });
    const form = await request.formData().catch(() => null);
    const parsed = schema.safeParse({ claimToken: form?.get('claimToken') });
    if (!parsed.success) return new Response('Invalid input', { status: 400 });
    const fail = () =>
        NextResponse.redirect(
            new URL('/claim/' + encodeURIComponent(parsed.data.claimToken) + '?error=x', request.nextUrl.origin),
            303,
        );
    try {
        const host = process.env.IRON_BRO_BACKEND_URL;
        const secret = process.env.IRON_BRO_INTERNAL_API_KEY;
        const proof = request.cookies.get(claimProofCookieName(parsed.data.claimToken))?.value;
        if (!host || !secret || !proof) return fail();
        const response = await fetch(new URL('/api/mcp/auth/claim/x/start', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(5000),
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify({ ...parsed.data, proof }),
        });
        if (!response.ok) return fail();
        const data = z
            .object({ postText: z.string().min(1).max(280) })
            .strict()
            .parse(await response.json());
        const intent = new URL('https://x.com/intent/post');
        intent.searchParams.set('text', data.postText);
        return NextResponse.redirect(intent, 303);
    } catch {
        return fail();
    }
}
