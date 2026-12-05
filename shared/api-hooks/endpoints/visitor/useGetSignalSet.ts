import { useQuery } from '@tanstack/react-query';
import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../queries/public.js';

/**
 * TEMPORARY PR #122 VISUAL FIXTURE — REMOVE BEFORE MERGE.
 * Synthetic data for designing Signal Set Performance, not actual review evidence.
 */
const previewSetStatistics = {
    setDeliveries: 96,
    scores: { weight: 3.4, rating: 0.124, performanceScore: 0.271 },
    memberPerformance: {
        delivery: { served: 356 },
        checkStatus: { checked: 290, skipped: 42, withheld: 24 },
        finding: { 'not-found': 136, suspected: 115, 'not-applicable': 39 },
        userVerdict: { confirmed: 76, 'false-positive': 29, irrelevant: 10 },
        fixStatus: { fixed: 45, deferred: 39, 'wont-fix': 24 },
        userNote: { provided: 65, withheld: 19 },
        signalFeedback: { ok: 241, incomplete: 33 },
    },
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
