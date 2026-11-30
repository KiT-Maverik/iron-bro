import { useQuery } from '@tanstack/react-query';

import { listPropositionNotes } from '@art/api';
import type { Id, ListPropositionNotes_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListPropositionNotes_QueryKey = readonly ['listPropositionNotes', Id | undefined];
type ListPropositionNotes_QueryOptions = UnifiedQueryOptions<
    ListPropositionNotes_ResponsePayload,
    ListPropositionNotes_ResponsePayload,
    ListPropositionNotes_QueryKey
>;
type ListPropositionNotes_QueryResult = UnifiedQueryResult<ListPropositionNotes_ResponsePayload>;

export const useListPropositionNotes = (propositionId?: Id, options: ListPropositionNotes_QueryOptions = {}) => {
    const query: ListPropositionNotes_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(propositionId),
        queryFn: async () => {
            const response = await listPropositionNotes(propositionId as Id);
            return response.data;
        },
        queryKey: ['listPropositionNotes', propositionId],
    });

    return {
        propositionNotes: query.data ?? [],
        getPropositionNotes: query,
    } as const;
};
