import { useQuery } from '@tanstack/react-query';

import { getSignal } from '@art/api';
import type { GetSignal_Input, GetSignal_Output } from '@art/contracts/api';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetSignal_QueryKey = readonly ['getSignal', GetSignal_Input['id'] | undefined];
type GetSignal_QueryOptions = UnifiedQueryOptions<
    GetSignal_Output,
    GetSignal_Output,
    GetSignal_QueryKey,
    Error
>;
type GetSignal_QueryResult = UnifiedQueryResult<GetSignal_Output, Error>;

/** Fetch a full public signal by ID; defer the request until an ID is available. */
export const useGetSignal = (signalId?: GetSignal_Input['id'], options: GetSignal_QueryOptions = {}) => {
    const query: GetSignal_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(signalId),
        queryKey: ['getSignal', signalId],
        queryFn: () => {
            if (!signalId) throw new Error('Signal ID is required');
            return getSignal({ id: signalId });
        },
    });

    return {
        signal: query.data,
        getSignal: query,
    } as const;
};
