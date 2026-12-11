import { useQuery } from '@tanstack/react-query';
import { getSignalStatistics } from '@iron-bro/api';
import type { GetSignalStatistics_Input, GetSignalStatistics_Output } from '@iron-bro/contracts/api';
import { signalQueryKeys } from '../../../types/query.types.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type StatisticsKey = ReturnType<typeof signalQueryKeys.statistics>;
type StatisticsOptions = UnifiedQueryOptions<
    GetSignalStatistics_Output,
    GetSignalStatistics_Output,
    StatisticsKey,
    Error
>;
type StatisticsResult = UnifiedQueryResult<GetSignalStatistics_Output, Error>;

/** Independent cache: statistics change without changing the signal definition. */
export const useGetSignalStatistics = (signalId?: GetSignalStatistics_Input['id'], options: StatisticsOptions = {}) => {
    const query: StatisticsResult = useQuery({
        ...options,
        enabled: (query) =>
            Boolean(signalId) &&
            (typeof options.enabled === 'function' ? options.enabled(query) : (options.enabled ?? true)),
        queryKey: signalQueryKeys.statistics(signalId),
        queryFn: () => {
            if (!signalId) throw new Error('Signal ID is required');
            return getSignalStatistics({ id: signalId });
        },
    });
    return { statistics: query.data, getSignalStatistics: query } as const;
};
