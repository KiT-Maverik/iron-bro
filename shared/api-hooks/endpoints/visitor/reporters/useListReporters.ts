import { useQuery } from '@tanstack/react-query';
import { listReporters } from '@iron-bro/api';
import { ListReporters_Input_Schema } from '@iron-bro/contracts/api';
import type { ListReporters_Input } from '@iron-bro/contracts/api';
import { reporterQueryKeys } from '../../../types/query.types.js';

export const useListReporters = (input: ListReporters_Input = {}) => {
    const page = ListReporters_Input_Schema.parse(input);
    const query = useQuery({
        queryKey: reporterQueryKeys.list(page.limit, page.offset),
        queryFn: () => listReporters(page),
    });
    return {
        reporters: query.data?.reporters ?? [],
        total: query.data?.total ?? 0,
        hasMore: query.data?.hasMore ?? false,
        listReporters: query,
    } as const;
};
