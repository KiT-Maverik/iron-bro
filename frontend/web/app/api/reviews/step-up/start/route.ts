import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import {
    WebReporterProfile_UpdateRequest_Schema,
} from '@iron-bro/contracts/api';
import { reviewWebFetch } from '../../../../reviews/_lib/api';
import {
    FLOW_COOKIE, FLOW_SECONDS, challengeFor, discoverProvider, makeState, makeVerifier, sealFlow,
    type StepUpAction,
} from '../_lib/flow';

export const runtime = 'nodejs';
const uuid = z.uuid();
const challengeSchema = z.object({
    nonce: z.string().min(10).max(1024),
    issuer: z.url(),
    clientId: z.string().min(1),
    maxAge: z.literal(0),
    prompt: z.literal('login'),
    expiresAt: z.iso.datetime(),
});

function formText(form: FormData, field: string): string {
    const value = form.get(field);
    return typeof value === 'string' ? value.trim() : '';
}

function identityPayload(form: FormData): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    for (const key of ['firstName', 'lastName', 'linkedinId'] as const) {
        const value = formText(form, key);
        const clear = formText(form, 'clear_' + key) === 'on';
        if (value && clear) throw new Error('Choose edit or clear, not both');
        if (clear) payload[key] = null;
        else if (value) payload[key] = value;
    }
    const visibility = formText(form, 'showOnLeaderboard');
    if (visibility === 'true' || visibility === 'false') payload.showOnLeaderboard = visibility === 'true';
    if (!Object.keys(payload).length) throw new Error('No identity changes selected');
    if (formText(form, 'consentToPersonalAttribution') !== 'on') throw new Error('Acknowledgement required');
    payload.consentToPersonalAttribution = true;
    return WebReporterProfile_UpdateRequest_Schema.parse(payload);
}

/**
 * Only an authenticated human can complete the subsequent provider login.
 * A browser cookie or MCP-derived login code alone cannot pass the backend guard.
 * CSRF is rejected before any challenge is requested.
 */
export async function POST(request: NextRequest) {
    const origin = request.headers.get('origin');
    if (origin !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const account = (await cookies()).get('ironbro_review_session')?.value;
    if (!account) return NextResponse.redirect(new URL('/reviews/login', request.url), 303);
    const destination = (reason: string) =>
        NextResponse.redirect(new URL('/reviews/reporter?error=' + reason, request.url), 303);
    try {
        if (Number(request.headers.get('content-length') ?? 0) > 8192) return destination('invalid');
        const form = await request.formData();
        const kind = formText(form, 'kind');
        let action: StepUpAction;
        let payload: Record<string, unknown>;
        if (kind === 'security-grant') {
            action = 'security-grant';
            const requestId = uuid.parse(formText(form, 'requestId'));
            const signalIds = form.getAll('signalIds').map((value) => uuid.parse(value));
            if (!signalIds.length || signalIds.length > 100 || new Set(signalIds).size !== signalIds.length) {
                throw new Error('Invalid selection');
            }
            payload = { requestId, signalIds };
        } else if (kind === 'identity-update') {
            action = 'identity-update';
            payload = identityPayload(form);
        } else if (kind === 'identity-read') {
            action = 'identity-read';
            payload = {};
        } else {
            throw new Error('Unsupported human action');
        }
        const challengeResponse = await reviewWebFetch('/api/web/security/step-up-challenges', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action, payload }),
        });
        if (!challengeResponse.ok) {
            const code = challengeResponse.status === 409 ? 'expired' : 'unavailable';
            if (action === 'security-grant') {
                return NextResponse.redirect(
                    new URL('/reviews/security-authorization?requestId=' + payload.requestId + '&error=' + code, request.url),
                    303,
                );
            }
            return destination(code);
        }
        const stepUp = challengeSchema.parse(await challengeResponse.json());
        const provider = await discoverProvider(stepUp.issuer);
        const state = makeState();
        const verifier = makeVerifier();
        const redirectUri = request.nextUrl.origin + '/api/reviews/step-up/callback';
        const flow = sealFlow({
            action,
            payload,
            state,
            verifier,
            clientId: stepUp.clientId,
            issuer: stepUp.issuer,
            tokenEndpoint: provider.tokenEndpoint,
            redirectUri,
            createdAt: Date.now(),
        });
        const auth = new URL(provider.authorizationEndpoint);
        auth.searchParams.set('response_type', 'code');
        auth.searchParams.set('client_id', stepUp.clientId);
        auth.searchParams.set('redirect_uri', redirectUri);
        auth.searchParams.set('scope', 'openid');
        auth.searchParams.set('state', state);
        auth.searchParams.set('code_challenge', challengeFor(verifier));
        auth.searchParams.set('code_challenge_method', 'S256');
        auth.searchParams.set('nonce', stepUp.nonce);
        auth.searchParams.set('prompt', 'login');
        auth.searchParams.set('max_age', '0');
        const response = NextResponse.redirect(auth, 303);
        response.cookies.set(FLOW_COOKIE, flow, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: FLOW_SECONDS,
        });
        response.headers.set('Cache-Control', 'no-store');
        response.headers.set('Referrer-Policy', 'no-referrer');
        return response;
    } catch {
        // Do not echo identity, challenge, JWT, provider failure or form content.
        return destination('unavailable');
    }
}
