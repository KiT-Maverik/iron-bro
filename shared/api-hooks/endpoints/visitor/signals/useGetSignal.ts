import { useQuery } from '@tanstack/react-query';
import type { GetSignal_Input, GetSignal_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../../queries/public.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type GetSignal_QueryKey = ReturnType<typeof publicQueryOptions.signal>['queryKey'];
type GetSignal_QueryOptions = UnifiedQueryOptions<GetSignal_Output, GetSignal_Output, GetSignal_QueryKey, Error>;
type GetSignal_QueryResult = UnifiedQueryResult<GetSignal_Output, Error>;

/** Fetch a full public signal by ID; defer the request until an ID is available. */
export const useGetSignal = (signalId?: GetSignal_Input['id'], options: GetSignal_QueryOptions = {}) => {
    const query: GetSignal_QueryResult = useQuery({
        ...options,
        ...publicQueryOptions.signal(signalId),
        enabled: (query) =>
            Boolean(signalId) &&
            (typeof options.enabled === 'function' ? options.enabled(query) : (options.enabled ?? true)),
    });

    return { signal: query.data, getSignal: query } as const;
};
