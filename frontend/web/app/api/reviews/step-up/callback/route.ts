import { randomBytes, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { WebReporterProfile_GetResponse_Schema } from '@iron-bro/contracts/api';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import { FLOW_COOKIE, openFlow, type StepUpFlow } from '../_lib/flow';

export const runtime = 'nodejs';
const grantSchema = z.object({
    token: z.string().regex(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/),
    requestId: z.uuid(),
    signalIds: z.array(z.uuid()).min(1).max(100),
    expiresAt: z.iso.datetime(),
});
const tokenSchema = z.object({ id_token: z.string().min(50).max(12000) });
const escaped = (s: string) =>
    s.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

function page(title: string, content: string, code = 200, enableCopy = false): NextResponse {
    const nonce = randomBytes(16).toString('base64');
    const style =
        'html{background:#090e12;color:#edf3ec;font:16px/1.6 system-ui,sans-serif;color-scheme:dark}body{max-width:720px;margin:8vh auto;padding:24px}h1{color:#c2fa89;font-size:clamp(26px,5vw,44px)}p{color:#c5d5c9}textarea{display:block;width:100%;min-height:210px;padding:16px;background:#11191e;color:#edf3ec;border:1px solid #6b8871;border-radius:8px;word-break:break-all}button,a{font:inherit;color:#c2fa89;cursor:pointer}button{background:#c2fa89;color:#10210e;padding:12px 16px;border:0;border-radius:6px;font-weight:bold;margin:12px 0}*:focus-visible{outline:3px solid #c2fa89;outline-offset:3px}';
    const script = enableCopy
        ? '<script nonce="' +
          nonce +
          '">const copy = document.getElementById("copy");const field = document.getElementById("prompt");copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(field.value);document.getElementById("result").textContent="Prompt copied. Paste it in your agent chat.";}catch{field.focus();field.select();document.getElementById("result").textContent="Clipboard access denied. The text is selected; use your keyboard to copy it manually.";}});history.replaceState(null,"","/reviews/security-authorization");</script>'
        : '';
    const html =
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' +
        escaped(title) +
        ' — Iron Bro</title><style nonce="' +
        nonce +
        '">' +
        style +
        '</style></head><body><main><h1>' +
        escaped(title) +
        '</h1>' +
        content +
        '</main>' +
        script +
        '</body></html>';
    return new NextResponse(html, {
        status: code,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'private, no-store, max-age=0',
            Pragma: 'no-cache',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Frame-Options': 'DENY',
            'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
            'Content-Security-Policy':
                "default-src 'none'; style-src 'nonce-" +
                nonce +
                "'; script-src 'nonce-" +
                nonce +
                "'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'none'",
        },
    });
}
function finish(response: NextResponse): NextResponse {
    response.cookies.set(FLOW_COOKIE, '', { path: '/', maxAge: 0, httpOnly: true, sameSite: 'lax' });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
function fail(): NextResponse {
    return finish(
        page(
            'Approval not completed',
            '<p>The verification expired, was cancelled, or could not be confirmed. No human authorization was issued.</p>' +
                '<p><a href="/reviews/reporter">Return to identity settings</a> or ' +
                '<a href="/reviews">return to reviews</a> and start again.</p>',
            403,
        ),
    );
}
function constantEqual(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
}
async function freshIdToken(flow: StepUpFlow, code: string): Promise<string> {
    const body = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: flow.clientId,
        redirect_uri: flow.redirectUri,
        code,
        code_verifier: flow.verifier,
    });
    // Some confidential OIDC clients need a server-held client secret.
    if (process.env.IRON_BRO_STEPUP_OIDC_CLIENT_SECRET) {
        body.set('client_secret', process.env.IRON_BRO_STEPUP_OIDC_CLIENT_SECRET);
    }
    const response = await fetch(flow.tokenEndpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
        body,
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
    });
    if (!response.ok || Number(response.headers.get('content-length') ?? 0) > 16384) {
        throw new Error('OIDC code exchange failed');
    }
    const raw = await response.text();
    if (raw.length > 16384) throw new Error('OIDC token response too large');
    return tokenSchema.parse(JSON.parse(raw)).id_token;
}

/**
 * The ID token never enters client code, query strings, localStorage, analytics
 * or logs. It travels only over a private Next->Express request header.
 */
export async function GET(request: NextRequest) {
    const flow = openFlow(request.cookies.get(FLOW_COOKIE)?.value);
    const query = request.nextUrl.searchParams;
    const code = query.get('code');
    const state = query.get('state');
    if (
        !flow ||
        !code ||
        code.length > 4096 ||
        !state ||
        !constantEqual(state, flow.state) ||
        request.nextUrl.origin + request.nextUrl.pathname !== flow.redirectUri
    ) {
        return fail();
    }
    try {
        const proof = await freshIdToken(flow, code);
        let path: string;
        let method: 'GET' | 'POST' | 'PATCH';
        if (flow.action === 'security-grant') {
            path = '/api/web/security/authorizations';
            method = 'POST';
        } else {
            path = '/api/web/reporter-profile';
            method = flow.action === 'identity-read' ? 'GET' : flow.action === 'identity-create' ? 'POST' : 'PATCH';
        }
        const response = await reviewWebFetch(path, {
            method,
            headers: {
                'x-ironbro-human-stepup': proof,
                ...(method === 'GET' ? {} : { 'content-type': 'application/json' }),
            },
            ...(method === 'GET' ? {} : { body: JSON.stringify(flow.payload) }),
        });
        if (!response.ok) throw new Error('Human approval rejected by backend');

        if (flow.action === 'security-grant') {
            const granted = grantSchema.parse(await response.json());
            const expected = flow.payload.signalIds;
            if (
                granted.requestId !== flow.payload.requestId ||
                !Array.isArray(expected) ||
                granted.signalIds.length !== expected.length ||
                granted.signalIds.some((id) => !expected.includes(id))
            ) {
                throw new Error('Authorization scope mismatch');
            }
            const prompt = [
                'The human owner independently reauthenticated and approved this specific Iron Bro security report scope.',
                'requestId: ' + granted.requestId,
                'Authorized signalIds: ' + granted.signalIds.join(', '),
                'securityAuthorizationToken: ' + granted.token,
                'Use the token only with report for this requestId and these exact signal IDs.',
                'Other security checks remain withheld; do not include their findings, source code or notes.',
                'The token expires at ' + granted.expiresAt + '. Do not store, log or forward it.',
            ].join('\n');
            return finish(
                page(
                    'Your Iron Bro is watching out for you.',
                    '<p>This one-hour capability permits only the selected signals in this issuance. Paste the prompt below into your agent chat. The browser does not submit a review.</p>' +
                        '<label for="prompt">One-time agent instruction</label><textarea id="prompt" readonly spellcheck="false">' +
                        escaped(prompt) +
                        '</textarea><button id="copy" type="button">Copy authorization prompt</button>' +
                        '<p id="result" role="status">If automatic copying fails, select the text and copy it manually.</p>' +
                        '<p><a href="/reviews">Return to reviews</a></p>',
                    200,
                    true,
                ),
            );
        }
        if (flow.action === 'identity-read') {
            const { profile } = WebReporterProfile_GetResponse_Schema.parse(await response.json());
            const rows = (['firstName', 'lastName', 'linkedinId'] as const)
                .map((key) => '<dt>' + escaped(key) + '</dt><dd>' + escaped(profile?.[key] ?? 'Not set') + '</dd>')
                .join('');
            return finish(
                page(
                    'Private identity — verified',
                    '<p>These are your current personal fields, revealed after fresh reauthentication. They are not shared with an agent. To change or clear them, return to your settings; every write requires its own confirmation.</p>' +
                        '<dl>' +
                        rows +
                        '</dl><a href="/reviews/reporter">Return to identity settings</a>',
                ),
            );
        }
        return finish(NextResponse.redirect(new URL('/reviews/reporter?updated=1', request.url), 303));
    } catch {
        // ID tokens, OIDC messages and backend payloads must never be logged.
        return fail();
    }
}
