import { NextRequest, NextResponse } from 'next/server';
import {
    NewsList_Schema,
    NewsStatus_Schema,
    NewsSeen_Request_Schema,
    NewsSeen_Response_Schema,
    NewsListQuery_Schema,
} from '@iron-bro/contracts/api';
import { z } from 'zod';
import {
    ironbroProfileConstraints,
    ironbroProfileLengthValid,
    reservedIronbroAliases,
    ownerSuperuserScopes,
} from '@iron-bro/db/safe';
import { AuthBodyError, parseBoundedForm, sameOriginForm } from '../../auth/_lib/formBody';

export type AccountBackend = (path: string, body?: unknown, token?: string) => Promise<Response>;
export type AccountDependencies = { ownerCookie: string; backend: AccountBackend };
const uuid = z.uuid();
const keyLabel = z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\u0000-\u001f\u007f]*$/u);
const generate = z.object({ ironbroId: uuid, idempotencyKey: uuid, label: keyLabel }).strict();
const withCredential = generate.omit({ label: true }).extend({ credentialId: uuid }).strict();
const renameKey = z.object({ ironbroId: uuid, credentialId: uuid, label: keyLabel }).strict();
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
            label: z.string().min(1).max(80),
            createdAt: z.iso.datetime(),
            expiresAt: z.iso.datetime().nullable(),
            revokedAt: z.iso.datetime().nullable(),
        }),
    ),
});
const accessResponseSchema = z
    .object({
        tier: z.enum(['the-high-ground', 'ainakin-slopwalker']).nullable(),
        restrictionExpiresAt: z.iso.datetime().nullable(),
        superuserExpiresAt: z.iso.datetime().nullable(),
        superuserScopes: z.array(z.enum(ownerSuperuserScopes)),
    })
    .strict();

const querySchema = z
    .object({
        ironbroId: uuid.optional(),
        cursor: uuid.optional(),
        status: z.enum(['open', 'completed', 'cancelled']).optional(),
        sortBy: z.enum(['created', 'name']).optional(),
        order: z.enum(['asc', 'desc']).optional(),
    })
    .strict();
const resourceNames = new Set(['ironbros', 'reviews', 'keys', 'access', 'news', 'news-status']);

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
    if (resource === 'news' || resource === 'news-status') {
        const cursor = z
            .string()
            .regex(/^[1-9]\d*$/)
            .refine((value) => Number.isSafeInteger(Number(value)));
        const page = z
            .string()
            .regex(/^[1-9]\d*$/)
            .refine((value) => Number(value) <= 100_000);
        const parsed = NewsListQuery_Schema.omit({ page: true })
            .extend({ cursor: cursor.optional(), page: page.optional() })
            .strict()
            .refine((value) =>
                (value.view ?? 'archive') === 'new' ? value.page === undefined : value.cursor === undefined,
            )
            .safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
        if (!parsed.success || (resource === 'news-status' && Object.keys(parsed.data).length > 0))
            return json({ code: 'INVALID_ARGUMENTS' }, 400);
        try {
            const query = new URLSearchParams();
            if (parsed.data.view) query.set('view', parsed.data.view);
            if (parsed.data.category) query.set('category', parsed.data.category);
            if (parsed.data.q) query.set('q', parsed.data.q);
            if (parsed.data.sort) query.set('sort', parsed.data.sort);
            if (parsed.data.cursor) query.set('cursor', parsed.data.cursor);
            if (parsed.data.page) query.set('page', parsed.data.page);
            const url = '/api/web/owner/' + resource + (query.size ? '?' + query.toString() : '');
            const response = await deps.backend(url, undefined, token);
            if (!response.ok) {
                return json(
                    { code: response.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'ACCOUNT_UNAVAILABLE' },
                    response.status === 401 ? 401 : 503,
                );
            }
            const result: unknown = await response.json();
            return json((resource === 'news' ? NewsList_Schema : NewsStatus_Schema).parse(result));
        } catch {
            return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
        }
    }
    const input = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    if (
        !input.success ||
        (resource !== 'reviews' &&
            (input.data.cursor ||
                input.data.status ||
                input.data.sortBy ||
                input.data.order ||
                (resource === 'access' && input.data.ironbroId)))
    )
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
        return json(
            resource === 'keys'
                ? metadata.parse(untrusted)
                : resource === 'access'
                  ? accessResponseSchema.parse(untrusted)
                  : (untrusted as Record<string, unknown>),
        );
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
    if (!['generate', 'rotate', 'revoke', 'rename', 'ack'].includes(action)) return json({ code: 'NOT_FOUND' }, 404);
    if (!sameOriginForm(request)) return json({ code: 'FORBIDDEN' }, 403);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    let payload: unknown;
    try {
        const form = await parseBoundedForm(request);
        payload = (
            action === 'ack' ? ack : action === 'generate' ? generate : action === 'rename' ? renameKey : withCredential
        ).parse(Object.fromEntries(form));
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
                  : action === 'rename'
                    ? z.object({ renamed: z.literal(true) })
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
        alias: z
            .string()
            .trim()
            .min(ironbroProfileConstraints.alias.minLength)
            .max(ironbroProfileConstraints.alias.maxLength)
            .regex(ironbroProfileConstraints.alias.regex)
            .refine((alias) => !reservedIronbroAliases.some((reserved) => reserved === alias)),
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
                            ? 'ALIAS_UNAVAILABLE'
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

/** Strict CSRF-protected, human-only news acknowledgement, shared with BFF tests. */
export async function handleNewsSeen(request: NextRequest, deps: AccountDependencies): Promise<NextResponse> {
    if (!sameOriginForm(request)) return json({ code: 'FORBIDDEN' }, 403);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    let payload: { lastSeenNewsId: number };
    try {
        const form = await parseBoundedForm(request);
        const raw = form.get('lastSeenNewsId');
        if (!raw || !/^(0|[1-9]\d*)$/.test(raw)) return json({ code: 'INVALID_ARGUMENTS' }, 400);
        payload = NewsSeen_Request_Schema.parse({ lastSeenNewsId: Number(raw) });
    } catch (error) {
        return json({ code: 'INVALID_ARGUMENTS' }, error instanceof AuthBodyError ? error.status : 400);
    }
    try {
        const response = await deps.backend('/api/web/owner/news/seen', payload, token);
        if (!response.ok)
            return json(
                { code: response.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'ACCOUNT_UNAVAILABLE' },
                response.status === 401 ? 401 : 503,
            );
        const result: unknown = await response.json();
        return json(NewsSeen_Response_Schema.parse(result));
    } catch {
        return json({ code: 'ACCOUNT_UNAVAILABLE' }, 503);
    }
}
