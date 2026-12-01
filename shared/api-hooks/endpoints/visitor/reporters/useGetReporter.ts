import { useQuery } from '@tanstack/react-query';
import { getReporter } from '@iron-bro/api';
import type { GetReporter_Input } from '@iron-bro/contracts/api';
import { reporterQueryKeys } from '../../../types/query.types.js';

export const useGetReporter = (input: GetReporter_Input) => {
    const query = useQuery({
        queryKey: reporterQueryKeys.detail(input.id, input.limit ?? 20, input.offset ?? 0),
        queryFn: () => getReporter(input),
    });
    return {
        reporter: query.data?.reporter ?? null,
        signals: query.data?.signals ?? [],
        hasMore: query.data?.hasMore ?? false,
        getReporter: query,
    } as const;
};
