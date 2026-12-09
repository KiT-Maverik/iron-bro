import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import { FLOW_COOKIE, openFlow } from '../_lib/flow';
import { WebReporterProfile_GetResponse_Schema } from '@iron-bro/contracts/api';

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
                flow?.action === 'security-grant'
                    ? '/reviews/security-authorization?requestId=' +
                          encodeURIComponent(String(flow.payload.requestId)) +
                          '&error=unavailable'
                    : '/reviews/reporter?error=unavailable',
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
        const checked = await reviewWebFetch('/api/web/security/step-up-verify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ challengeId: flow.challengeId, code, action: flow.action, payload: flow.payload }),
        });
        if (!checked.ok) return fail();
        const proof = verify.parse(await checked.json()).stepUpToken;
        const isSecurity = flow.action === 'security-grant';
        const isRead = flow.action === 'identity-read';
        const response = await reviewWebFetch(
            isSecurity ? '/api/web/security/authorizations' : '/api/web/reporter-profile',
            {
                method: isRead ? 'GET' : isSecurity || flow.action === 'identity-create' ? 'POST' : 'PATCH',
                headers: { 'x-ironbro-human-stepup': proof, ...(isRead ? {} : { 'content-type': 'application/json' }) },
                ...(isRead ? {} : { body: JSON.stringify(flow.payload) }),
            },
        );
        if (!response.ok) return fail();
        if (isSecurity) {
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
                'The human owner independently approved submitting these safeguarded signal results via email.',
                'requestId: ' + result.requestId,
                'Authorized signalIds: ' + result.signalIds.join(', '),
                'securityAuthorizationToken: ' + result.token,
                'Other safeguarded findings are NOT approved; they remain pending, not automatically withheld.',
                'Expires: ' + result.expiresAt,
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
        if (isRead) {
            const { profile } = WebReporterProfile_GetResponse_Schema.parse(await response.json());
            const rows = (['firstName', 'lastName', 'linkedinId'] as const)
                .map((key) => '<dt>' + escape(key) + '</dt><dd>' + escape(profile?.[key] ?? 'Not set') + '</dd>')
                .join('');
            return finish(page('Private identity verified', '<dl>' + rows + '</dl>'));
        }
        return finish(NextResponse.redirect(new URL('/reviews/reporter?updated=1', request.url), 303));
    } catch {
        return fail();
    }
}
