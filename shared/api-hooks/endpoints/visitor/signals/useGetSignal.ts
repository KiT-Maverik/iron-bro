import { useQuery } from '@tanstack/react-query';
import type { GetSignal_Input, GetSignal_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../../queries/public.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type GetSignal_QueryKey = ReturnType<typeof publicQueryOptions.signal>['queryKey'];
type GetSignal_QueryOptions = UnifiedQueryOptions<GetSignal_Output, GetSignal_Output, GetSignal_QueryKey, Error>;
type GetSignal_QueryResult = UnifiedQueryResult<GetSignal_Output, Error>;

/**
 * TEMPORARY PR #122 VISUAL FIXTURE — REMOVE BEFORE MERGE.
 * Never persist or report these invented values as real signal statistics.
 */
const previewSignalStatistics = {
    scores: { weight: 47, rating: 0.231, performanceScore: 0.488 },
    delivery: { served: 128 },
    checkStatus: { checked: 108, skipped: 12, withheld: 8 },
    finding: { 'not-found': 51, suspected: 42, 'not-applicable': 15 },
    userVerdict: { confirmed: 28, 'false-positive': 9, irrelevant: 5 },
    fixStatus: { fixed: 21, deferred: 12, 'wont-fix': 7 },
    userNote: { provided: 31, withheld: 13 },
    signalFeedback: { ok: 77, incomplete: 12, 'incorrect-classification': 6 },
} satisfies NonNullable<GetSignal_Output['statistics']>;

/** Fetch a full public signal by ID; defer the request until an ID is available. */
export const useGetSignal = (signalId?: GetSignal_Input['id'], options: GetSignal_QueryOptions = {}) => {
    const query: GetSignal_QueryResult = useQuery({
        ...options,
        ...publicQueryOptions.signal(signalId),
        enabled: (query) =>
            Boolean(signalId) &&
            (typeof options.enabled === 'function' ? options.enabled(query) : (options.enabled ?? true)),
    });

    // PR-only display override: the API and TanStack Query cache retain the actual nullable response.
    const signal = query.data
        ? { ...query.data, statistics: query.data.statistics ?? previewSignalStatistics }
        : undefined;
    return { signal, getSignal: query } as const;
};
