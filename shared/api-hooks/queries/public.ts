import { getSignal, getSignalSet, listSignalSets, listSignals } from '@iron-bro/api';
import type { PublicApiOptions } from '@iron-bro/api';
import {
    ListSignals_Input_Schema,
    ListSignalSets_Input_Schema,
    withPublicCatalogSortDefaults,
} from '@iron-bro/contracts/api';
import type { GetSignal_Input, ListSignals_Input, ListSignalSets_Input } from '@iron-bro/contracts/api';
import { signalQueryKeys } from '../types/query.types.js';

/**
 * Shared keys and fetch functions for server prefetch and browser queries.
 * Pass server-only fetch options from Server Components; never serialize them to the browser.
 */
export const publicQueryOptions = {
    sets: (options?: PublicApiOptions, input: ListSignalSets_Input = {}) => {
        const pagination = ListSignalSets_Input_Schema.parse(input);
        return {
            queryKey: [
                'listSignalSets',
                pagination.limit,
                pagination.page ?? 1,
                pagination.type ?? null,
                pagination.category ?? null,
                pagination.area ?? null,
                pagination.languages ?? null,
                pagination.frameworks ?? null,
                pagination.architectureStyles ?? null,
                pagination.runtimes ?? null,
                pagination.ecosystems ?? null,
                pagination.tools ?? null,
                pagination.agentEnvironments ?? null,
                pagination.sortBy ?? null,
                pagination.sortBy ? (pagination.sortOrder ?? 'desc') : null,
            ] as const,
            queryFn: () => listSignalSets(options, pagination),
        };
    },
    set: (id: string, options?: PublicApiOptions) => ({
        queryKey: ['signalSets', 'detail', id] as const,
        queryFn: () => getSignalSet({ id }, options),
    }),
    signal: (id: GetSignal_Input['id'] | undefined, options?: PublicApiOptions) => ({
        queryKey: signalQueryKeys.detail(id),
        queryFn: () => {
            if (!id) throw new Error('Signal ID is required');
            return getSignal({ id }, options);
        },
    }),
    signals: (input: ListSignals_Input, options?: PublicApiOptions) => {
        const normalized = ListSignals_Input_Schema.parse(withPublicCatalogSortDefaults(input));
        return {
            queryKey: signalQueryKeys.list(
                normalized.category,
                normalized.limit,
                normalized.cursor ?? null,
                normalized.setId,
                normalized.area,
                normalized,
                normalized.page ?? null,
                normalized.sortBy,
                normalized.sortOrder,
            ),
            queryFn: () => listSignals(normalized, options),
        };
    },
} as const;
