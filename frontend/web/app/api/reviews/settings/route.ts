import { NextRequest, NextResponse } from 'next/server';
import { sameOriginForm } from '../../auth/_lib/formBody';
import { z } from 'zod';
import {
    WebAnonymizationPreference_UpdateRequest_Schema,
    WebAnonymizationPreference_Response_Schema,
    WebSafeguardPolicies_BatchUpdateRequest_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';
import { reviewWebFetch } from '../../../reviews/_lib/api';
import { OWNER_COOKIE } from '../../../api/auth/_lib/session';
import { qaReviewCookieName, qaReviewUpdate, qaOwnerToken, isQaBackendEnabled } from '../../../_lib/qaBackend';

export const runtime = 'nodejs';

/** BFF: only a same-origin, signed-in human can update review settings. */
const settingsRequest = z.discriminatedUnion('action', [
    z.object({
        action: z.literal('anonymization-update'),
        payload: WebAnonymizationPreference_UpdateRequest_Schema,
    }).strict(),
    z.object({
        action: z.literal('safeguards-update'),
        payload: WebSafeguardPolicies_BatchUpdateRequest_Schema,
    }).strict(),
]);

export async function POST(request: NextRequest) {
    if (!sameOriginForm(request))
        return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    if (Number(request.headers.get('content-length') ?? 0) > 8192)
        return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 413 });
    let action: z.infer<typeof settingsRequest>;
    try {
        action = settingsRequest.parse(await request.json());
    } catch {
        return NextResponse.json({ code: 'INVALID_ARGUMENTS' }, { status: 400 });
    }
    if (isQaBackendEnabled()) {
        const token = request.cookies.get(OWNER_COOKIE)?.value ?? qaOwnerToken() ?? undefined;
        const result = qaReviewUpdate(action.action, action.payload, request.cookies.get(qaReviewCookieName)?.value, token);
        const response = NextResponse.json(result.body, { status: result.status, headers: { 'cache-control': 'private, no-store' } });
        if (result.cookie) response.cookies.set(qaReviewCookieName, result.cookie, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
        });
        return response;
    }
    try {
        const anonymization = action.action === 'anonymization-update';
        const path = anonymization
            ? '/api/web/privacy/anonymization'
            : '/api/web/security/safeguards';
        const response = await reviewWebFetch(path, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(action.payload),
        });
        if (!response.ok) {
            // Preserve authorization/CAS failure semantics without leaking backend details.
            const code = response.status === 403 ? 'SUPERUSER_REQUIRED'
                : response.status === 409 ? 'SETTINGS_CONFLICT' : 'SETTINGS_UNAVAILABLE';
            return NextResponse.json({ code }, { status: response.status });
        }
        const output = await response.json();
        const result = anonymization
            ? WebAnonymizationPreference_Response_Schema.parse(output)
            : WebSafeguardPolicies_Response_Schema.parse(output);
        return NextResponse.json(result, { headers: { 'cache-control': 'private, no-store' } });
    } catch {
        return NextResponse.json({ code: 'SETTINGS_UNAVAILABLE' }, { status: 503 });
    }
}
