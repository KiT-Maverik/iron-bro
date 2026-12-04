import { useQuery } from '@tanstack/react-query';
import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../queries/public.js';

/**
 * TEMPORARY PR #122 VISUAL FIXTURE — REMOVE BEFORE MERGE.
 * Synthetic data for designing Signal Set Performance, not actual review evidence.
 */
const previewSetStatistics = {
    setPageRequests: 156,
    issuedChecks: 240,
    checked: 170,
    suspected: 55,
    confirmed: 28,
    falsePositive: 15,
    confirmationRate: 0.55,
} satisfies NonNullable<GetSignalSet_Output['statistics']>;

export function useGetSignalSet(id: string) {
    const query = useQuery(publicQueryOptions.set(id));
    // PR-only display override: preserve the backend value in the query cache.
    const set = query.data ? { ...query.data, statistics: query.data.statistics ?? previewSetStatistics } : null;
    return { set, getSignalSet: query } as const;
}
