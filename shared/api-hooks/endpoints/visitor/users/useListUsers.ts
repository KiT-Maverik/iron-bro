import { useQuery } from '@tanstack/react-query';

import { listUsers } from '@art/api';
import type { ListUsers_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListUsers_QueryKey = readonly ['listUsers'];
type ListUsers_QueryOptions = UnifiedQueryOptions<
    ListUsers_ResponsePayload,
    ListUsers_ResponsePayload,
    ListUsers_QueryKey
>;
type ListUsers_QueryResult = UnifiedQueryResult<ListUsers_ResponsePayload>;

export const useListUsers = (options: ListUsers_QueryOptions = {}) => {
    const query: ListUsers_QueryResult = useQuery({
        ...options,
        queryFn: async () => {
            const response = await listUsers();
            return response.data;
        },
        queryKey: ['listUsers'],
    });

    return {
        users: query.data ?? [],
        getUsers: query,
    } as const;
};
