import { claimProofCookieName } from '../../_lib/proofCookie';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';
const schema = z
    .object({
        claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/),
        postUrl: z.url().max(400),
    })
    .strict();

export async function POST(request: NextRequest) {
    if (
        request.headers.get('origin') !== request.nextUrl.origin ||
        Number(request.headers.get('content-length') ?? 0) > 4096
    )
        return new Response('Forbidden', { status: 403 });
    const form = await request.formData().catch(() => null);
    const result = schema.safeParse({ claimToken: form?.get('claimToken'), postUrl: form?.get('postUrl') });
    if (!result.success) return new Response('Invalid input', { status: 400 });
    const fail = () =>
        NextResponse.redirect(
            new URL('/claim/' + encodeURIComponent(result.data.claimToken) + '?error=x', request.nextUrl.origin),
            303,
        );
    try {
        const host = process.env.IRON_BRO_BACKEND_URL,
            secret = process.env.IRON_BRO_INTERNAL_API_KEY;
        const proof = request.cookies.get(claimProofCookieName(result.data.claimToken))?.value;
        if (!host || !secret || !proof) return fail();
        const response = await fetch(new URL('/api/mcp/auth/claim/x/verify', host), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': secret },
            body: JSON.stringify({ ...result.data, proof }),
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) return fail();
        const credential = z
            .object({
                claimed: z.literal(true),
                username: z.string().regex(/^[a-z][a-z0-9-]{2,63}$/),
                apiKey: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/),
            })
            .strict()
            .parse(await response.json());
        // Both dynamic values are restricted to HTML-safe ASCII by the schemas above.
        // A one-time HTML response avoids putting the credential in a redirect URL,
        // cookie, persistent browser storage or MCP tool result.
        const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Iron Bro API key</title></head>
<body>
<main>
<h1>@${credential.username} claimed successfully</h1>
<p>Your API key is shown <strong>only once</strong>. Copy it now and save it in your MCP client's credential storage. Do not share it with your AI agent or paste it into a chat.</p>
<pre><code>${credential.apiKey}</code></pre>
<p>Configure your MCP client to send this key as <code>Authorization: Bearer ...</code> when connecting to <code>/api/mcp</code>.</p>
<p>If you leave this page without saving the key, it cannot be retrieved.</p>
</main>
</body>
</html>`;
        return new Response(html, {
            status: 200,
            headers: {
                'content-type': 'text/html; charset=utf-8',
                'cache-control': 'private, no-store, max-age=0',
                'referrer-policy': 'no-referrer',
                'content-security-policy':
                    "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
                'x-content-type-options': 'nosniff',
                'x-frame-options': 'DENY',
                'x-robots-tag': 'noindex, nofollow, noarchive',
                'set-cookie':
                    claimProofCookieName(result.data.claimToken) +
                    '=; Path=/api/ironbro/claim; Max-Age=0; HttpOnly; SameSite=Lax' +
                    (request.nextUrl.protocol === 'https:' ? '; Secure' : ''),
            },
        });
    } catch {
        return fail();
    }
}
