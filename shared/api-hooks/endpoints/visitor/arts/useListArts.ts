import { useQuery } from '@tanstack/react-query';

import { listArts } from '@art/api';
import { listArts_SortableFields } from '@art/contracts';
import type { ListArts_ResponsePayload } from '@art/contracts';

import { useSortableFields, useSearchableFields, useSearch } from '@hooks';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListArts_QueryKey = readonly ['listArts'];

type ListArts_QueryOptions = UnifiedQueryOptions<ListArts_ResponsePayload, ListArts_ResponsePayload, ListArts_QueryKey>;

type ListArts_QueryResult = UnifiedQueryResult<ListArts_ResponsePayload>;

export const useListArts = (options: ListArts_QueryOptions = {}) => {
    const sortableFields = useSortableFields(listArts_SortableFields);

    const search = useSearch({
        localStorageKey: 'listArts',
        sortableFields: listArts_SortableFields,
    });

    const query: ListArts_QueryResult = useQuery({
        ...options,
        queryFn: async () => {
            const response = await listArts({limit: 12, offset: 0});
            return response.data;
        },
        queryKey: ['listArts'],
    });

    return {
        arts: query.data?.content ?? [],
        listArts: query,
    };
};
