import { createHash } from 'node:crypto';
import { technologyFacetKeys, signalCategoryCodeValues } from '@iron-bro/db/safe';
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

/**
 * Cursor is an opaque, versioned keyset token bound to its query filters.
 * A bad token is a client error, never a server crash or an arbitrary SQL offset.
 */
export function readSignalCursor(input: FilterFingerprintInput): SignalCursorPosition | null {
    if (!input.cursor) return null;
    try {
        if (!/^[A-Za-z0-9_-]+$/.test(input.cursor)) throw new Error('Malformed base64url');
        const text = Buffer.from(input.cursor, 'base64url').toString('utf8');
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
            token.filterHash !== signalFilterHash(input) ||
            Buffer.from(text).toString('base64url') !== input.cursor
        ) {
            throw new Error('Cursor incompatible with filters');
        }
        return token.after;
    } catch {
        throw new McpHttpError(
            400,
            'INVALID_CURSOR',
            'Cursor is invalid or does not match these filters; restart without cursor',
        );
    }
}

/** Trim the size+1 fetch to the issued page, preserving continuation metadata. */
export function createSignalPage<T extends SignalCursorPosition>(
    input: FilterFingerprintInput,
    rows: T[],
    totalMatches: number,
) {
    const size = input.size ?? 10;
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
