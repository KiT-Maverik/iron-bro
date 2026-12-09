import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import {
    WebSafeguardPolicy_UpdateRequest_Schema,
    WebAnonymizationPreference_UpdateRequest_Schema,
} from '@iron-bro/contracts/api';
import { FLOW_COOKIE, sealFlow, type StepUpAction } from '../_lib/flow';

export const runtime = 'nodejs';
const uuid = z.uuid();
const challenge = z.object({ challengeId: z.uuid(), expiresAt: z.iso.datetime() }).strict();
const formText = (form: FormData, key: string) => {
    const value = form.get(key);
    return typeof value === 'string' ? value.trim() : '';
};

export async function POST(request: NextRequest) {
    if (request.headers.get('origin') !== request.nextUrl.origin) return new Response('Forbidden', { status: 403 });
    let kind = '';
    const destination = (code: string) => {
        const base =
            kind === 'safeguard-update'
                ? '/reviews/security'
                : kind === 'anonymization-update'
                  ? '/reviews/privacy'
                  : '/reviews';
        return NextResponse.redirect(new URL(base + '?notice=security-' + code, request.url), 303);
    };
    try {
        if (Number(request.headers.get('content-length') ?? 0) > 8192) return destination('invalid');
        const form = await request.formData();
        kind = formText(form, 'kind');
        let action: StepUpAction, payload: Record<string, unknown>;
        if (kind === 'security-grant') {
            action = 'security-grant';
            const requestId = uuid.parse(formText(form, 'requestId'));
            const signalIds = form.getAll('signalIds').map((value) => uuid.parse(value));
            if (!signalIds.length || signalIds.length > 100 || new Set(signalIds).size !== signalIds.length)
                throw new Error('Invalid scope');
            payload = { requestId, signalIds };
        } else if (kind === 'safeguard-update') {
            action = 'safeguard-update';
            payload = WebSafeguardPolicy_UpdateRequest_Schema.parse({
                category: formText(form, 'category'),
                requireHumanApproval: formText(form, 'requireHumanApproval') === 'true',
                expectedRequireHumanApproval: formText(form, 'expectedRequireHumanApproval') === 'true',
            });
            if (
                !['true', 'false'].includes(formText(form, 'requireHumanApproval')) ||
                !['true', 'false'].includes(formText(form, 'expectedRequireHumanApproval'))
            )
                throw new Error('Invalid safeguard setting');
        } else if (kind === 'anonymization-update') {
            action = 'anonymization-update';
            const readDelay = (key: string) => {
                const raw = formText(form, key);
                if (raw === 'off') return null;
                if (!/^(1|4|6|8|12|24)$/.test(raw)) throw new Error('Invalid delay');
                return Number(raw);
            };
            payload = WebAnonymizationPreference_UpdateRequest_Schema.parse({
                autoAnonymizeAfterHours: readDelay('autoAnonymizeAfterHours'),
                expectedAutoAnonymizeAfterHours: readDelay('expectedAutoAnonymizeAfterHours'),
            });
        } else throw new Error('Unsupported step-up action');

        const response = await reviewWebFetch('/api/web/security/step-up-challenges', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action, payload }),
        });
        if (!response.ok) return destination('unavailable');
        const result = challenge.parse(await response.json());
        const encrypted = sealFlow({ action, payload, challengeId: result.challengeId, createdAt: Date.now() });
        const next = NextResponse.redirect(new URL('/reviews/step-up', request.url), 303);
        next.cookies.set(FLOW_COOKIE, encrypted, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/api/reviews/step-up',
            maxAge: 5 * 60,
        });
        next.headers.set('cache-control', 'private, no-store');
        return next;
    } catch {
        return destination('unavailable');
    }
}
