import { claimProofCookieName } from '../../_lib/proofCookie';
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
    const parsed = schema.safeParse({ claimToken: form?.get('claimToken'), code: form?.get('code') });
    if (!parsed.success) return new Response('Invalid input', { status: 400 });
    const back = (error: boolean) =>
        NextResponse.redirect(
            new URL(
                '/claim/' + encodeURIComponent(parsed.data.claimToken) + (error ? '?error=email' : ''),
                request.nextUrl.origin,
            ),
            303,
        );
    try {
        const host = process.env.IRON_BRO_BACKEND_URL;
        const secret = process.env.IRON_BRO_INTERNAL_API_KEY;
        if (!host || !secret) return back(true);
        const response = await fetch(new URL('/api/mcp/auth/claim/email/verify', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(6000),
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify(parsed.data),
        });
        if (!response.ok) return back(true);
        const proof = z
            .object({ verified: z.literal(true), proof: z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/) })
            .strict()
            .parse(await response.json());
        const redirect = back(false);
        redirect.cookies.set(claimProofCookieName(parsed.data.claimToken), proof.proof, {
            path: '/api/ironbro/claim',
            httpOnly: true,
            sameSite: 'lax',
            secure: request.nextUrl.protocol === 'https:',
            maxAge: 7 * 24 * 60 * 60,
        });
        return redirect;
    } catch {
        return back(true);
    }
}
