import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import { FLOW_COOKIE, openFlow } from '../_lib/flow';
import {
    WebSafeguardPolicies_Response_Schema,
    WebAnonymizationPolicy_Response_Schema,
    ReviewAnonymizationConsent_Response_Schema,
} from '@iron-bro/contracts/api';

export const runtime = 'nodejs';
const verify = z.object({ stepUpToken: z.string().regex(/^ibhuman_[A-Za-z0-9_-]{43}$/) }).strict();
const grant = z.object({
    token: z.string().regex(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/),
    requestId: z.uuid(),
    signalIds: z.array(z.uuid()),
    expiresAt: z.iso.datetime(),
});
const escape = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const page = (title: string, body: string) => {
    const html =
        '<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">' +
        '<title>' +
        escape(title) +
        '</title></head><body style="max-width:680px;margin:70px auto;font:16px system-ui">' +
        '<main><h1>' +
        escape(title) +
        '</h1>' +
        body +
        '</main></body></html>';
    return new NextResponse(html, {
        status: 200,
        headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'private, no-store',
            'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
            'referrer-policy': 'no-referrer',
            'x-robots-tag': 'noindex, nofollow',
        },
    });
};
export async function POST(request: NextRequest) {
    if (
        request.headers.get('origin') !== request.nextUrl.origin ||
        Number(request.headers.get('content-length') ?? 0) > 4096
    )
        return new Response('Forbidden', { status: 403 });
    const fail = () => NextResponse.redirect(new URL('/reviews?notice=security-unavailable', request.url), 303);
    const flow = openFlow(request.cookies.get(FLOW_COOKIE)?.value);
    if (!flow) return fail();
    const form = await request.formData().catch(() => null);
    const code = form?.get('code');
    if (typeof code !== 'string' || !/^\d{8}$/.test(code)) return fail();
    const finish = (result: NextResponse) => {
        result.cookies.set(FLOW_COOKIE, '', { path: '/api/reviews/step-up', maxAge: 0, httpOnly: true });
        return result;
    };
    try {
        const checked = await reviewWebFetch('/api/web/security/step-up-verify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ challengeId: flow.challengeId, code, action: flow.action, payload: flow.payload }),
        });
        if (!checked.ok) return fail();
        const proof = verify.parse(await checked.json()).stepUpToken;
        if (flow.action === 'review-anonymize') {
            const issued = await reviewWebFetch('/api/web/security/anonymization/consents', {
                method: 'POST',
                headers: { 'x-ironbro-human-stepup': proof, 'content-type': 'application/json' },
                body: JSON.stringify(flow.payload),
            });
            if (!issued.ok) return fail();
            const result = ReviewAnonymizationConsent_Response_Schema.parse(await issued.json());
            const sessionId = flow.payload.reviewSessionId;
            if (typeof sessionId !== 'string') return fail();
            const prompt = [
                'I independently authorized permanent live-data anonymization of this closed Iron Bro review.',
                'Call anonymize_review_session with:',
                'reviewSessionId: ' + sessionId,
                'authorizationToken: ' + result.authorizationToken,
                'idempotencyKey: <NEW UUID>',
                'This deletes all original session results, history, share/CI access from the live database.',
                'Protected backups may retain records until their separate retention expiry.',
                'The token expires: ' + result.expiresAt,
            ].join('\n');
            return finish(
                page(
                    'Review anonymization approved',
                    '<p>Copy this one-use authorization into your agent chat only. Never put it in code or a log.</p>' +
                        '<textarea readonly rows="12" cols="78">' +
                        escape(prompt) +
                        '</textarea>',
                ),
            );
        }
        if (flow.action === 'anonymization-delay') {
            const updated = await reviewWebFetch('/api/web/security/anonymization', {
                method: 'PUT',
                headers: { 'x-ironbro-human-stepup': proof, 'content-type': 'application/json' },
                body: JSON.stringify(flow.payload),
            });
            if (!updated.ok) return fail();
            WebAnonymizationPolicy_Response_Schema.parse(await updated.json());
            return finish(
                NextResponse.redirect(new URL('/reviews?notice=anonymization-delay-updated', request.url), 303),
            );
        }
        if (flow.action === 'safeguard-update') {
            const updated = await reviewWebFetch('/api/web/security/safeguards', {
                method: 'PUT',
                headers: { 'x-ironbro-human-stepup': proof, 'content-type': 'application/json' },
                body: JSON.stringify(flow.payload),
            });
            if (!updated.ok) return fail();
            WebSafeguardPolicies_Response_Schema.parse(await updated.json());
            return finish(NextResponse.redirect(new URL('/reviews?notice=safeguard-updated', request.url), 303));
        }
        const response = await reviewWebFetch('/api/web/security/authorizations', {
            method: 'POST',
            headers: {
                'x-ironbro-human-stepup': proof,
                'content-type': 'application/json',
            },
            body: JSON.stringify(flow.payload),
        });
        if (!response.ok) return fail();
        {
            const result = grant.parse(await response.json());
            const selected = flow.payload.signalIds;
            if (
                result.requestId !== flow.payload.requestId ||
                !Array.isArray(selected) ||
                result.signalIds.length !== selected.length ||
                result.signalIds.some((id) => !selected.includes(id))
            )
                return fail();
            const prompt = [
                'The human owner independently approved disclosing these exact safeguarded signal findings via email.',
                'requestId: ' + result.requestId,
                'Authorized signalIds: ' + result.signalIds.join(', '),
                'securityAuthorizationToken: ' + result.token,
                'Unapproved safeguarded findings remain pending. Do not disclose or auto-withhold them. Expires: ' +
                    result.expiresAt,
            ].join('\n');
            return finish(
                page(
                    'Safeguarded signal scope approved',
                    '<p>Copy this prompt once into your agent chat. Do not share or store it.</p>' +
                        '<textarea readonly rows="12" cols="78">' +
                        escape(prompt) +
                        '</textarea>',
                ),
            );
        }
    } catch {
        return fail();
    }
}
