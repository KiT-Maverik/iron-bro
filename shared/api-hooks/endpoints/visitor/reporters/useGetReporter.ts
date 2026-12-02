import { useQuery } from '@tanstack/react-query';
import { getReporter } from '@iron-bro/api';
import { GetReporter_Input_Schema } from '@iron-bro/contracts/api';
import type { GetReporter_Input } from '@iron-bro/contracts/api';
import { reporterQueryKeys } from '../../../types/query.types.js';

export const useGetReporter = (input: GetReporter_Input) => {
    const page = GetReporter_Input_Schema.parse(input);
    const query = useQuery({
        queryKey: reporterQueryKeys.detail(page.id, page.limit, page.offset),
        queryFn: () => getReporter(page),
    });
    return {
        reporter: query.data?.reporter ?? null,
        signals: query.data?.signals ?? [],
        hasMore: query.data?.hasMore ?? false,
        getReporter: query,
    } as const;
};
