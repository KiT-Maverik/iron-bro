import { useQuery } from '@tanstack/react-query';

import { listPropositions } from '@art/api';
import type { ListPropositions_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListPropositions_QueryKey = readonly ['listPropositions'];
type ListPropositions_QueryOptions = UnifiedQueryOptions<
    ListPropositions_ResponsePayload,
    ListPropositions_ResponsePayload,
    ListPropositions_QueryKey
>;
type ListPropositions_QueryResult = UnifiedQueryResult<ListPropositions_ResponsePayload>;

export const useListPropositions = (options: ListPropositions_QueryOptions = {}) => {
    const query: ListPropositions_QueryResult = useQuery({
        ...options,
        queryFn: async () => {
            const response = await listPropositions();
            return response.data;
        },
        queryKey: ['listPropositions'],
    });

    return {
        propositions: query.data ?? [],
        getPropositions: query,
    } as const;
};
