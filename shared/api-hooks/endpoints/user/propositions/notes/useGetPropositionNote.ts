import { useQuery } from '@tanstack/react-query';

import { getPropositionNote } from '@art/api';
import type { GetPropositionNote_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetPropositionNote_QueryKey = readonly ['getPropositionNote', Id | undefined];
type GetPropositionNote_QueryOptions = UnifiedQueryOptions<
    GetPropositionNote_ResponsePayload,
    GetPropositionNote_ResponsePayload,
    GetPropositionNote_QueryKey
>;
type GetPropositionNote_QueryResult = UnifiedQueryResult<GetPropositionNote_ResponsePayload>;

export const useGetPropositionNote = (propositionNoteId?: Id, options: GetPropositionNote_QueryOptions = {}) => {
    const query: GetPropositionNote_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(propositionNoteId),
        queryFn: async () => {
            const response = await getPropositionNote(propositionNoteId as Id);
            return response.data;
        },
        queryKey: ['getPropositionNote', propositionNoteId],
    });

    return {
        propositionNote: query.data,
        getPropositionNote: query,
    } as const;
};
