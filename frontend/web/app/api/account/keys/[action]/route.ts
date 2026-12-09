import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { OWNER_COOKIE, AuthBodyError, authBackend, parseBoundedForm, sameOriginForm } from '../../../auth/_lib/session';

export const runtime = 'nodejs';
const uuid = z.uuid();
const generate = z.object({ ironbroId: uuid, idempotencyKey: uuid }).strict();
const withCredential = generate.extend({ credentialId: uuid }).strict();
const ack = z.object({ credentialId: uuid, idempotencyKey: uuid }).strict();
const privateHeaders = {
    'Cache-Control': 'private, no-store',
    Pragma: 'no-cache',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'X-Content-Type-Options': 'nosniff',
};

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
    const { action } = await params;
    if (!['generate', 'rotate', 'revoke', 'ack'].includes(action))
        return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404, headers: privateHeaders });
    if (!sameOriginForm(request) || request.headers.get('sec-fetch-site') === 'cross-site')
        return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403, headers: privateHeaders });
    const token = request.cookies.get(OWNER_COOKIE)?.value;
    if (!token) return NextResponse.json({ code: 'HUMAN_OWNER_REQUIRED' }, { status: 401, headers: privateHeaders });
    let payload: unknown;
    try {
        const form = await parseBoundedForm(request);
        const body = Object.fromEntries(form);
        payload = (action === 'ack' ? ack : action === 'generate' ? generate : withCredential).parse(body);
    } catch (error) {
        return NextResponse.json(
            { code: 'INVALID_ARGUMENTS' },
            { status: error instanceof AuthBodyError ? error.status : 400, headers: privateHeaders },
        );
    }
    try {
        const response = await authBackend('/api/web/owner/keys/' + action, payload, token);
        // No key material is included in error responses.
        if (!response.ok) {
            const code =
                response.status === 403
                    ? 'OWNER_STEPUP_REQUIRED'
                    : response.status === 401
                      ? 'HUMAN_OWNER_REQUIRED'
                      : response.status === 404
                        ? 'NOT_FOUND'
                        : response.status === 409
                          ? 'KEY_OPERATION_CONFLICT'
                          : 'ACCOUNT_UNAVAILABLE';
            return NextResponse.json({ code }, { status: response.status, headers: privateHeaders });
        }
        const result = await response.json();
        const output =
            action === 'revoke'
                ? z.object({ revoked: z.literal(true) })
                : action === 'ack'
                  ? z.object({ acknowledged: z.literal(true) })
                  : z.object({ credentialId: uuid, apiKey: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) });
        return NextResponse.json(output.parse(result), { headers: privateHeaders });
    } catch {
        // Keep the client's original idempotency UUID on retry; the backend replays
        // the same sealed key until explicit acknowledgement or recovery expiry.
        return NextResponse.json({ code: 'ACCOUNT_UNAVAILABLE' }, { status: 503, headers: privateHeaders });
    }
}
