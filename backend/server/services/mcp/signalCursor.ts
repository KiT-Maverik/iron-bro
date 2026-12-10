import { createHash } from 'node:crypto';
import { technologyFacetKeys, signalCategoryCodeValues, defaultReviewBatchSize } from '@iron-bro/db/safe';
import type { McpSignalQuery } from '@iron-bro/contracts/mcp';
import { McpHttpError } from './mcp.errors.js';

export type SignalCursorPosition = { category: (typeof signalCategoryCodeValues)[number]; index: number; id: string };
type FilterFingerprintInput = McpSignalQuery & {
    profileFingerprint?: string;
    thresholdPolicyFingerprint?: string;
};
type SignalCursor = { v: 2; after: SignalCursorPosition; filterHash: string };

const uniqueSorted = (items: readonly string[] | undefined) => [...new Set(items ?? [])].sort();

/** Pagination may vary in size; category, area, set ID and actual matching filters may not change. */
export function signalFilterHash(input: FilterFingerprintInput): string {
    const facets = technologyFacetKeys.map((key) => {
        const value = input.projectContext?.[key];
        return [key, Array.isArray(value) ? uniqueSorted(value) : []] as const;
    });
    const filters = {
        ...(input.signalId ? { signalId: input.signalId } : {}),
        category: input.category ?? null,
        area: input.area ?? null,
        setId: input.setId ?? null,
        ...(input.categories?.length ? { categories: uniqueSorted(input.categories) } : {}),
        ...(input.areas?.length ? { areas: uniqueSorted(input.areas) } : {}),
        ...(input.setIds?.length ? { setIds: uniqueSorted(input.setIds) } : {}),
        architectureStyles: uniqueSorted(input.architectureStyles),
        ...(input.profileFingerprint ? { profileFingerprint: input.profileFingerprint } : {}),
        ...(input.thresholdPolicyFingerprint ? { thresholdPolicyFingerprint: input.thresholdPolicyFingerprint } : {}),
        projectContext: facets,
    };
    return createHash('sha256').update(JSON.stringify(filters)).digest('hex');
}

export function makeSignalCursor(input: FilterFingerprintInput, after: SignalCursorPosition): string {
    const value: SignalCursor = { v: 2, after, filterHash: signalFilterHash(input) };
    return Buffer.from(JSON.stringify(value)).toString('base64url');
}

const invalidSignalCursor = () =>
    new McpHttpError(
        400,
        'INVALID_CURSOR',
        'Cursor is invalid or does not match these filters; restart without cursor',
    );

/**
 * Parse a versioned, canonical cursor without requiring private owner policy.
 * This validation must run before database access even for Premium requests.
 */
function parseSignalCursor(cursor: string): SignalCursor {
    try {
        if (!/^[A-Za-z0-9_-]+$/.test(cursor)) throw new Error('Malformed base64url');
        const text = Buffer.from(cursor, 'base64url').toString('utf8');
        const payload: unknown = JSON.parse(text);
        if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
            throw new Error('Malformed token');
        }
        const token = payload as Partial<SignalCursor>;
        if (
            token.v !== 2 ||
            !token.after ||
            !signalCategoryCodeValues.includes(token.after.category) ||
            !Number.isSafeInteger(token.after.index) ||
            token.after.index <= 0 ||
            token.after.index > 2147483647 ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token.after.id) ||
            !/^[0-9a-f]{64}$/i.test(token.filterHash ?? '') ||
            Buffer.from(text).toString('base64url') !== cursor
        ) {
            throw new Error('Malformed cursor');
        }
        return token as SignalCursor;
    } catch {
        throw invalidSignalCursor();
    }
}

export function validateSignalCursorSyntax(cursor: string | undefined): void {
    if (cursor) parseSignalCursor(cursor);
}

/**
 * Validate the same token against the effective filters and saved policy
 * revision AFTER entitlement and owner policy are resolved.
 */
export function readSignalCursor(input: FilterFingerprintInput): SignalCursorPosition | null {
    if (!input.cursor) return null;
    const token = parseSignalCursor(input.cursor);
    if (token.filterHash !== signalFilterHash(input)) throw invalidSignalCursor();
    return token.after;
}

/** Trim the size+1 fetch to the issued page, preserving continuation metadata. */
export function createSignalPage<T extends SignalCursorPosition>(
    input: FilterFingerprintInput,
    rows: T[],
    totalMatches: number,
) {
    const size = input.size ?? defaultReviewBatchSize;
    const hasMore = rows.length > size;
    const signals = rows.slice(0, size);
    const lastSignal = signals[signals.length - 1];
    return {
        signals,
        pagination: {
            totalMatches,
            hasMore,
            nextCursor:
                hasMore && lastSignal
                    ? makeSignalCursor(input, {
                          category: lastSignal.category,
                          index: lastSignal.index,
                          id: lastSignal.id,
                      })
                    : null,
        },
    };
}
