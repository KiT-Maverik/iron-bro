import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import { FLOW_COOKIE, openFlow } from '../_lib/flow';
import { completeSettingsAction } from '../_lib/completeSettingsAction';
import { ReviewAnonymizationConsent_Response_Schema } from '@iron-bro/contracts/api';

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
    const flow = openFlow(request.cookies.get(FLOW_COOKIE)?.value);
    const fail = () =>
        NextResponse.redirect(
            new URL(
                (flow?.action === 'safeguard-update'
                    ? '/reviews/security'
                    : flow?.action === 'anonymization-update'
                      ? '/reviews/privacy'
                      : '/reviews') + '?notice=security-unavailable',
                request.url,
            ),
            303,
        );
    if (!flow) return fail();
    const form = await request.formData().catch(() => null);
    const code = form?.get('code');
    if (typeof code !== 'string' || !/^\d{8}$/.test(code)) return fail();
    const finish = (result: NextResponse) => {
        result.cookies.set(FLOW_COOKIE, '', { path: '/api/reviews/step-up', maxAge: 0, httpOnly: true });
        return result;
    };
    try {
        if (flow.action === 'review-anonymize') {
            const verified = await reviewWebFetch('/api/web/security/step-up-verify', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    challengeId: flow.challengeId,
                    code,
                    action: flow.action,
                    payload: flow.payload,
                }),
            });
            if (!verified.ok) return fail();
            const step = verify.parse(await verified.json());
            const issued = await reviewWebFetch('/api/web/security/anonymization/consents', {
                method: 'POST',
                headers: { 'x-ironbro-human-stepup': step.stepUpToken, 'content-type': 'application/json' },
                body: JSON.stringify(flow.payload),
            });
            if (!issued.ok) return fail();
            const result = ReviewAnonymizationConsent_Response_Schema.parse(await issued.json());
            const id = flow.payload.reviewSessionId;
            if (typeof id !== 'string' || !z.uuid().safeParse(id).success) return fail();
            const prompt = [
                'I independently authorized irreversible live anonymization of this closed Iron Bro review.',
                'Call anonymize_review_session with:',
                'reviewSessionId: ' + id,
                'authorizationToken: ' + result.authorizationToken,
                'idempotencyKey: <NEW UUID>',
                'The original live history, share/CI links will be deleted.',
                'Protected backups may still contain earlier copies until expiry.',
                'The token expires: ' + result.expiresAt,
            ].join('\n');
            return finish(
                page(
                    'Review anonymization approved',
                    '<p>Copy this one-use approval into your agent conversation only. Never store it in code.</p>' +
                        '<textarea readonly rows="12" cols="78">' +
                        escape(prompt) +
                        '</textarea>',
                ),
            );
        }
        if (flow.action === 'safeguard-update' || flow.action === 'anonymization-update') {
            const completed = await completeSettingsAction(
                flow.action,
                flow.payload,
                flow.challengeId,
                code,
                reviewWebFetch,
            );
            if (!completed) return fail();
            const destination = flow.action === 'safeguard-update' ? '/reviews/security' : '/reviews/privacy';
            return finish(NextResponse.redirect(new URL(destination + '?notice=' + completed, request.url), 303));
        }
        const checked = await reviewWebFetch('/api/web/security/step-up-verify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ challengeId: flow.challengeId, code, action: flow.action, payload: flow.payload }),
        });
        if (!checked.ok) return fail();
        const proof = verify.parse(await checked.json()).stepUpToken;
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
