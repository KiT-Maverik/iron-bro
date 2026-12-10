import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ironbroProfileConstraints, ironbroProfileLengthValid, reservedIronbroUsernames } from '@iron-bro/db/safe';
import { AuthBodyError, parseBoundedForm, sameOriginForm } from '../../auth/_lib/formBody';

export type AccountBackend = (path: string, body?: unknown, token?: string) => Promise<Response>;
export type AccountDependencies = { ownerCookie: string; backend: AccountBackend };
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
    Vary: 'Cookie',
};
const json = (body: Record<string, unknown>, status = 200) =>
    NextResponse.json(body, { status, headers: privateHeaders });
const metadata = z.object({
    keys: z.array(
        z.object({
            id: uuid,
            ironbroId: uuid,
            keyPrefix: z.string().max(24),
            scopes: z.array(z.string()),
            createdAt: z.iso.datetime(),
            expiresAt: z.iso.datetime().nullable(),
            revokedAt: z.iso.datetime().nullable(),
        }),
    ),
});
const querySchema = z.object({ ironbroId: uuid.optional(), cursor: uuid.optional() }).strict();
const resourceNames = new Set(['ironbros', 'reviews', 'keys']);

/** Exact NextRequest -> NextResponse code path shared by production route and tests. */
export async function handleAccountRead(
    request: NextRequest,
    context: { params: Promise<{ resource: string }> },
    deps: AccountDependencies,
): Promise<NextResponse> {
    const { resource } = await context.params;
    if (!resourceNames.has(resource)) return json({ code: 'NOT_FOUND' }, 404);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    const input = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    if (!input.success || (resource !== 'reviews' && input.data.cursor))
        return json({ code: 'INVALID_ARGUMENTS' }, 400);
    const query = new URLSearchParams(input.data as Record<string, string>);
    try {
        const response = await deps.backend(
            '/api/web/owner/' + resource + (query.size ? '?' + query.toString() : ''),
            undefined,
            token,
        );
        if (!response.ok) {
            const code =
                response.status === 401
                    ? 'HUMAN_OWNER_REQUIRED'
                    : response.status === 403
                      ? 'FORBIDDEN'
                      : response.status === 404
                        ? 'NOT_FOUND'
                        : 'ACCOUNT_UNAVAILABLE';
            return json({ code }, response.status);
        }
        const untrusted: unknown = await response.json();
        // In particular, metadata responses can NEVER pass an upstream raw key
        // or digest to the browser, even if a backend regression adds a field.
        return json(resource === 'keys' ? metadata.parse(untrusted) : (untrusted as Record<string, unknown>));
    } catch {
        return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
    }
}

/** A strict Origin-protected, bounded-form BFF; raw key is returned ONLY here. */
export async function handleAccountMutation(
    request: NextRequest,
    context: { params: Promise<{ action: string }> },
    deps: AccountDependencies,
): Promise<NextResponse> {
    const { action } = await context.params;
    if (!['generate', 'rotate', 'revoke', 'ack'].includes(action)) return json({ code: 'NOT_FOUND' }, 404);
    if (!sameOriginForm(request)) return json({ code: 'FORBIDDEN' }, 403);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    let payload: unknown;
    try {
        const form = await parseBoundedForm(request);
        payload = (action === 'ack' ? ack : action === 'generate' ? generate : withCredential).parse(
            Object.fromEntries(form),
        );
    } catch (error) {
        return json({ code: 'INVALID_ARGUMENTS' }, error instanceof AuthBodyError ? error.status : 400);
    }
    try {
        const response = await deps.backend('/api/web/owner/keys/' + action, payload, token);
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
            return json({ code }, response.status);
        }
        const value: unknown = await response.json();
        const result =
            action === 'revoke'
                ? z.object({ revoked: z.literal(true) })
                : action === 'ack'
                  ? z.object({ acknowledged: z.literal(true) })
                  : z.object({ credentialId: uuid, apiKey: z.string().regex(/^ibak_[A-Za-z0-9_-]{43}$/) });
        return json(result.parse(value));
    } catch {
        // Preserve the idempotency UUID on the client's retry: ambiguous POSTs
        // must never silently mint a new key.
        return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
    }
}


const profileUpdateSchema = z
    .object({
        username: z
            .string()
            .trim()
            .min(ironbroProfileConstraints.username.minLength)
            .max(ironbroProfileConstraints.username.maxLength)
            .regex(ironbroProfileConstraints.username.regex)
            .refine((alias) => !reservedIronbroUsernames.some((reserved) => reserved === alias)),
        displayName: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName)),
        bio: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .transform((value) => value || null),
    })
    .strict();

const aliasAvailabilityQuery = z
    .object({
        username: z
            .string()
            .min(ironbroProfileConstraints.username.minLength)
            .max(ironbroProfileConstraints.username.maxLength)
            .regex(ironbroProfileConstraints.username.regex),
    })
    .strict();

/** Read-only, owner-authenticated availability hint; uniqueness is rechecked by the database on save. */
export async function handleIronbroAliasAvailability(
    request: NextRequest,
    deps: AccountDependencies,
): Promise<NextResponse> {
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);

    const parsed = aliasAvailabilityQuery.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) return json({ code: 'INVALID_ARGUMENTS' }, 400);
    const username = parsed.data.username;
    if (reservedIronbroUsernames.some((reserved) => reserved === username)) return json({ available: false });

    try {
        const response = await deps.backend(
            '/api/web/owner/ironbros/alias-availability?username=' + encodeURIComponent(username),
            undefined,
            token,
        );
        if (!response.ok) return json({ code: 'ACCOUNT_UNAVAILABLE' }, response.status);
        const result = z.object({ available: z.boolean() }).strict().parse(await response.json());
        return json(result);
    } catch {
        return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
    }
}

/** Only a verified Meatbag owner can change the public Iron Bro profile. */
export async function handleIronbroProfileUpdate(
    request: NextRequest,
    deps: AccountDependencies,
): Promise<NextResponse> {
    if (!sameOriginForm(request)) return json({ code: 'FORBIDDEN' }, 403);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);

    let payload: z.output<typeof profileUpdateSchema>;
    try {
        const form = await parseBoundedForm(request);
        payload = profileUpdateSchema.parse(Object.fromEntries(form));
    } catch (error) {
        return json({ code: 'INVALID_ARGUMENTS' }, error instanceof AuthBodyError ? error.status : 400);
    }

    try {
        const response = await deps.backend('/api/web/owner/ironbros/profile', payload, token);
        if (!response.ok) {
            return json(
                {
                    code:
                        response.status === 409
                            ? 'USERNAME_UNAVAILABLE'
                            : response.status === 401
                              ? 'HUMAN_OWNER_REQUIRED'
                              : response.status === 404
                                ? 'NOT_FOUND'
                                : response.status === 400
                                  ? 'INVALID_ARGUMENTS'
                                  : 'ACCOUNT_UNAVAILABLE',
                },
                response.status,
            );
        }
        return json({ updated: true });
    } catch {
        return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
    }
}
