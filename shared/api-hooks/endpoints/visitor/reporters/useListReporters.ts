import { useQuery } from '@tanstack/react-query';
import { listReporters } from '@iron-bro/api';
import type { ListReporters_Input } from '@iron-bro/contracts/api';
import { reporterQueryKeys } from '../../../types/query.types.js';

export const useListReporters = (input: ListReporters_Input = {}) => {
    const query = useQuery({
        queryKey: reporterQueryKeys.list(input.limit ?? 20, input.offset ?? 0),
        queryFn: () => listReporters(input),
    });
    return {
        reporters: query.data?.reporters ?? [],
        total: query.data?.total ?? 0,
        hasMore: query.data?.hasMore ?? false,
        listReporters: query,
    } as const;
};
