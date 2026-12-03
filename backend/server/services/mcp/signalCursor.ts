import { createHash } from 'node:crypto';
import { technologyFacetKeys } from '@iron-bro/db/safe';
import type { GetSignalsApi_Request } from '@iron-bro/contracts/api';
import { McpHttpError } from './mcp.errors.js';

type FilterFingerprintInput = GetSignalsApi_Request & { profileFingerprint?: string };
type SignalCursor = { v: 1; after: string; filterHash: string };

const uniqueSorted = (items: readonly string[] | undefined) => [...new Set(items ?? [])].sort();

/** Pagination may vary in size; category, area, set ID and actual matching filters may not change. */
export function signalFilterHash(input: FilterFingerprintInput): string {
    const facets = technologyFacetKeys.map((key) => {
        const value = input.projectContext?.[key];
        return [key, Array.isArray(value) ? uniqueSorted(value) : []] as const;
    });
    const filters = {
        category: input.category ?? null,
        area: input.area ?? null,
        setId: input.setId ?? null,
        architectureStyles: uniqueSorted(input.architectureStyles),
        ...(input.profileFingerprint ? { profileFingerprint: input.profileFingerprint } : {}),
        projectContext: facets,
    };
    return createHash('sha256').update(JSON.stringify(filters)).digest('hex');
}

export function makeSignalCursor(input: FilterFingerprintInput, after: string): string {
    const value: SignalCursor = { v: 1, after, filterHash: signalFilterHash(input) };
    return Buffer.from(JSON.stringify(value)).toString('base64url');
}

/**
 * Cursor is an opaque, versioned keyset token bound to its query filters.
 * A bad token is a client error, never a server crash or an arbitrary SQL offset.
 */
export function readSignalCursor(input: FilterFingerprintInput): string | null {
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
            token.v !== 1 ||
            typeof token.after !== 'string' ||
            !token.after ||
            token.after.length > 128 ||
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
export function createSignalPage<T extends { id: string }>(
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
            nextCursor: hasMore && lastSignal ? makeSignalCursor(input, lastSignal.id) : null,
        },
    };
}
