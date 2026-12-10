import 'server-only';

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';

/**
 * TEMPORARY PR #270: authenticated Vercel Preview-only review settings QA.
 * The real backend must verify the human owner session before using these helpers.
 * The signed, short-lived UI grant is never forwarded to or honored by the real backend.
 * Remove this module and its call sites before merging.
 */
export function isQaReviewPreviewEnabled() {
    return process.env.VERCEL_ENV === 'preview' && Boolean(process.env.IRON_BRO_BACKEND_URL);
}

export const qaPreviewChallengeCookie = 'ironbro_review_preview_challenge';
export const qaPreviewGrantCookie = 'ironbro_review_preview_grant';

type SignedValue = {
    kind: 'challenge' | 'grant';
    expiresAt: string;
    scopes: OwnerSuperuserScope[];
    challengeId?: string;
};

function sign(value: string, ownerToken: string) {
    return createHmac('sha256', ownerToken).update('ironbro-review-preview-v1:' + value).digest('base64url');
}

function seal(payload: SignedValue, ownerToken: string) {
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return encoded + '.' + sign(encoded, ownerToken);
}

function unseal(raw: string | undefined, ownerToken: string, kind: SignedValue['kind']): SignedValue | null {
    if (!raw || raw.length > 1500) return null;
    const [encoded, signature, extra] = raw.split('.');
    if (!encoded || !signature || extra !== undefined) return null;
    const expected = sign(encoded, ownerToken);
    const received = Buffer.from(signature);
    const valid = received.length === expected.length &&
        timingSafeEqual(received, Buffer.from(expected));
    if (!valid) return null;
    try {
        const payload: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
        const candidate = payload as Record<string, unknown>;
        if (candidate.kind !== kind || typeof candidate.expiresAt !== 'string' ||
            !Number.isFinite(Date.parse(candidate.expiresAt)) ||
            Date.parse(candidate.expiresAt) <= Date.now() ||
            !Array.isArray(candidate.scopes) || candidate.scopes.length === 0 ||
            candidate.scopes.length > ownerSuperuserScopes.length ||
            new Set(candidate.scopes).size !== candidate.scopes.length ||
            candidate.scopes.some((scope) => !ownerSuperuserScopes.includes(scope))) return null;
        if (kind === 'challenge' && (typeof candidate.challengeId !== 'string' ||
            !/^[0-9a-f-]{36}$/.test(candidate.challengeId))) return null;
        return candidate as SignedValue;
    } catch {
        return null;
    }
}

export function createQaPreviewChallenge(ownerToken: string, scopes: OwnerSuperuserScope[]) {
    const challengeId = randomUUID();
    const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
    return {
        challengeId,
        expiresAt,
        cookie: seal({ kind: 'challenge', challengeId, expiresAt, scopes }, ownerToken),
    };
}

export function qaPreviewChallengeScopes(ownerToken: string, cookie: string | undefined, challengeId: string) {
    const value = unseal(cookie, ownerToken, 'challenge');
    return value?.challengeId === challengeId ? value.scopes : null;
}

export function createQaPreviewGrant(ownerToken: string, scopes: OwnerSuperuserScope[]) {
    const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
    return seal({ kind: 'grant', expiresAt, scopes }, ownerToken);
}

export function qaPreviewGrantedScopes(ownerToken: string, cookie?: string) {
    const value = unseal(cookie, ownerToken, 'grant');
    return value?.scopes ?? [];
}

export function qaPreviewAccessOverlay(
    raw: Record<string, unknown>,
    ownerToken: string,
    grantCookie?: string,
) {
    const grant = unseal(grantCookie, ownerToken, 'grant');
    return {
        ...raw,
        superuserExpiresAt: grant?.expiresAt ?? null,
        superuserScopes: grant?.scopes ?? [],
    };
}
