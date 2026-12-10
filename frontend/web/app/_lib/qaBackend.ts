import 'server-only';

import { randomBytes } from 'node:crypto';
import { signalCategoryCodeValues, signalCategoryLabels, ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';
import {
    WebAnonymizationPreference_Response_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';

/**
 * TEMPORARY PR #270 QA backend fixture. In local app:start:dev:msw mode the
 * Next.js server must mock its own BFF/upstream calls too: browser MSW cannot
 * intercept Server Component fetches or server-side auth/setting routes.
 *
 * The explicit dev MSW opt-in wins over a configured IRON_BRO_BACKEND_URL
 * (including the placeholder in .env.local). Never enable via this flag in
 * production. Remove this adapter and its call sites before merging.
 */
export function isQaBackendEnabled() {
    return (process.env.NODE_ENV === 'development' &&
            process.env.NEXT_PUBLIC_ENABLE_MSW === 'true') ||
        (!process.env.IRON_BRO_BACKEND_URL &&
            (process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development'));
}

const baseToken = 'ibh_' + 'a'.repeat(43);
const reviewCookie = 'ironbro_qa_review_settings';
const ironbroId = '11111111-1111-4111-8111-111111111111';

export const qaReviewCookieName = reviewCookie;
export function qaOwnerToken() {
    return isQaBackendEnabled() ? baseToken : null;
}

function getGrant(token?: string) {
    if (!token?.startsWith('ibh_') || token === baseToken) return { scopes: [] as OwnerSuperuserScope[], expiresAt: null as string | null };
    try {
        const bytes = Buffer.from(token.slice(4), 'base64url');
        if (bytes.length !== 32 || bytes[0] !== 0x51) throw new Error('invalid QA token');
        const expiresAt = bytes.readUInt32BE(2) * 1000;
        if (expiresAt <= Date.now()) return { scopes: [] as OwnerSuperuserScope[], expiresAt: null };
        return {
            scopes: ownerSuperuserScopes.filter((_, index) => (bytes[1] & (1 << index)) !== 0),
            expiresAt: new Date(expiresAt).toISOString(),
        };
    } catch {
        return { scopes: [] as OwnerSuperuserScope[], expiresAt: null };
    }
}

export function qaHasScope(token: string | undefined, scope: OwnerSuperuserScope) {
    return getGrant(token).scopes.includes(scope);
}

function tokenWithScopes(scopes: readonly OwnerSuperuserScope[]) {
    const bytes = randomBytes(32);
    bytes[0] = 0x51;
    bytes[1] = ownerSuperuserScopes.reduce((mask, scope, index) => mask | (scopes.includes(scope) ? 1 << index : 0), 0);
    bytes.writeUInt32BE(Math.floor(Date.now() / 1000) + 300, 2);
    return 'ibh_' + bytes.toString('base64url');
}

function qaResponse(body: unknown, status = 200) {
    return Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });
}

export function qaAuthBackend(path: string, body?: unknown, token?: string): Response {
    if (!isQaBackendEnabled()) throw new Error('QA backend unavailable');
    if (path === '/api/web/owner/access') {
        const grant = getGrant(token);
        return qaResponse({
            tier: 'the-high-ground',
            restrictionExpiresAt: null,
            superuserExpiresAt: grant.expiresAt,
            superuserScopes: grant.scopes,
        });
    }
    if (path === '/api/web/owner/me') return qaResponse({
        type: 'human', email: 'verified@example.com', hasPassword: true, ironbros: [],
    });
    if (path === '/api/web/owner/ironbros') return qaResponse({ ironbros: [] });
    if (path === '/api/web/owner/keys') return qaResponse({ keys: [] });
    if (path === '/api/web/owner/stepup/start') {
        const candidate = body as { scopes?: unknown } | undefined;
        const scopes = candidate?.scopes;
        if (!Array.isArray(scopes) || !scopes.length ||
            new Set(scopes).size !== scopes.length ||
            scopes.some((scope) => !ownerSuperuserScopes.includes(scope)))
            return qaResponse({ code: 'INVALID_ARGUMENTS' }, 400);
        const mask = ownerSuperuserScopes.reduce((value, scope, index) =>
            value | (scopes.includes(scope) ? 1 << index : 0), 0);
        return qaResponse({
            accepted: true,
            challengeId: '00000000-0000-4000-8000-' + mask.toString(16).padStart(12, '0'),
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
        });
    }
    if (path === '/api/web/owner/stepup/complete') {
        const input = body as { challengeId?: string; code?: string } | undefined;
        const mask = Number.parseInt(input?.challengeId?.slice(-12) ?? '', 16);
        if (!/^00000000-0000-4000-8000-[0-9a-f]{12}$/.test(input?.challengeId ?? '') ||
            !Number.isInteger(mask) || mask <= 0 || mask >= (1 << ownerSuperuserScopes.length) ||
            input?.code !== '12345678')
            return qaResponse({ code: 'STEPUP_FAILED' }, 401);
        const scopes = ownerSuperuserScopes.filter((_, index) => (mask & (1 << index)) !== 0);
        return qaResponse({
            token: tokenWithScopes(scopes),
            scope: 'human',
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000).toISOString(),
        });
    }
    if (path === '/api/web/owner/stepup/revoke') return qaResponse({
        token: baseToken,
        scope: 'human',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000).toISOString(),
    });
    return qaResponse({ code: 'NOT_AVAILABLE_IN_QA' }, 503);
}

type QaPolicy = {
    category: (typeof signalCategoryCodeValues)[number];
    label: string;
    defaultRequireHumanApproval: boolean;
    requireHumanApproval: boolean;
    override: boolean | null;
};

type QaReviewState = { hours: number | null; values: Record<string, boolean> };
function readState(encoded?: string): QaReviewState {
    if (!encoded) return { hours: null, values: {} };
    try {
        const value: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('bad cookie');
        const record = value as Record<string, unknown>;
        const hours = record.hours;
        const values = record.values;
        return {
            hours: typeof hours === 'number' && Number.isFinite(hours) ? hours : null,
            values: values && typeof values === 'object' && !Array.isArray(values)
                ? Object.fromEntries(Object.entries(values).filter(([key, val]) =>
                    signalCategoryCodeValues.some((category) => category === key) && typeof val === 'boolean')) as Record<string, boolean>
                : {},
        };
    } catch {
        return { hours: null, values: {} };
    }
}

function policies(state: QaReviewState): QaPolicy[] {
    return signalCategoryCodeValues.map((category) => {
        const defaultRequireHumanApproval = category === 'SEC';
        const requireHumanApproval = state.values[category] ?? defaultRequireHumanApproval;
        return {
            category,
            label: signalCategoryLabels[category],
            defaultRequireHumanApproval,
            requireHumanApproval,
            override: requireHumanApproval === defaultRequireHumanApproval ? null : requireHumanApproval,
        };
    });
}

export function qaReviewGet(path: string, encoded?: string): Response {
    const state = readState(encoded);
    if (path === '/api/web/privacy/anonymization')
        return qaResponse(WebAnonymizationPreference_Response_Schema.parse({
            ironbroId, autoAnonymizeAfterHours: state.hours, upcomingClosedReviews: [],
        }));
    if (path === '/api/web/security/safeguards')
        return qaResponse(WebSafeguardPolicies_Response_Schema.parse({ ironbroId, policies: policies(state) }));
    return qaResponse({ code: 'NOT_AVAILABLE_IN_QA' }, 404);
}

export type QaReviewUpdateResult = { status: number; body: unknown; cookie?: string };
export function qaReviewUpdate(action: 'anonymization-update' | 'safeguards-update', payload: unknown, encoded?: string, token?: string): QaReviewUpdateResult {
    const state = readState(encoded);
    const allowedScope = action === 'anonymization-update' ? 'reviews:anonymization' : 'reviews:safeguards';
    if (!qaHasScope(token, allowedScope))
        return { status: 403, body: { code: 'SUPERUSER_REQUIRED' } };
    if (action === 'anonymization-update') {
        const update = payload as { autoAnonymizeAfterHours: number | null; expectedAutoAnonymizeAfterHours: number | null };
        if (update.expectedAutoAnonymizeAfterHours !== state.hours)
            return { status: 409, body: { code: 'SETTINGS_CONFLICT' } };
        state.hours = update.autoAnonymizeAfterHours;
        return {
            status: 200,
            body: WebAnonymizationPreference_Response_Schema.parse({
                ironbroId, autoAnonymizeAfterHours: state.hours, upcomingClosedReviews: [],
            }),
            cookie: Buffer.from(JSON.stringify(state)).toString('base64url'),
        };
    }
    const update = payload as { updates: { category: string; requireHumanApproval: boolean; expectedRequireHumanApproval: boolean }[] };
    const current = policies(state);
    if (update.updates.some((item) => current.find((policy) => policy.category === item.category)?.requireHumanApproval !== item.expectedRequireHumanApproval))
        return { status: 409, body: { code: 'SETTINGS_CONFLICT' } };
    for (const item of update.updates) state.values[item.category] = item.requireHumanApproval;
    return {
        status: 200,
        body: WebSafeguardPolicies_Response_Schema.parse({ ironbroId, policies: policies(state) }),
        cookie: Buffer.from(JSON.stringify(state)).toString('base64url'),
    };
}
