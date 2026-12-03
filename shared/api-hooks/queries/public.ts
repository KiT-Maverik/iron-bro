import { queryOptions } from '@tanstack/react-query';
import { getBook, getSignal, getSignalSet, getSignalSetAnalytics, listBooks, listSignalSets, listSignals } from '@iron-bro/api';
import type { PublicApiOptions } from '@iron-bro/api';
import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';
import type { GetSignal_Input, ListSignals_Input } from '@iron-bro/contracts/api';
import { signalQueryKeys } from '../types/query.types.js';

/**
 * Shared keys and fetch functions for server prefetch and browser queries.
 * Pass server-only fetch options from Server Components; never serialize them to the browser.
 */
export const publicQueryOptions = {
    books: (options?: PublicApiOptions) =>
        queryOptions({ queryKey: ['books', 'list'] as const, queryFn: () => listBooks(options) }),
    book: (slug: string, options?: PublicApiOptions) =>
        queryOptions({ queryKey: ['books', 'detail', slug] as const, queryFn: () => getBook({ slug }, options) }),
    sets: (options?: PublicApiOptions) =>
        queryOptions({ queryKey: ['listSignalSets'] as const, queryFn: () => listSignalSets(options) }),
    set: (id: string, options?: PublicApiOptions) =>
        queryOptions({ queryKey: ['signalSets', 'detail', id] as const, queryFn: () => getSignalSet({ id }, options) }),
    setAnalytics: (id: string, options?: PublicApiOptions) =>
        queryOptions({
            queryKey: ['signalSets', 'analytics', id] as const,
            queryFn: () => getSignalSetAnalytics({ id }, options),
            staleTime: 60_000,
        }),
    signal: (id: GetSignal_Input['id'] | undefined, options?: PublicApiOptions) =>
        queryOptions({
            queryKey: signalQueryKeys.detail(id),
            queryFn: () => {
                if (!id) throw new Error('Signal ID is required');
                return getSignal({ id }, options);
            },
        }),
    signals: (input: ListSignals_Input, options?: PublicApiOptions) => {
        const normalized = ListSignals_Input_Schema.parse(input);
        return queryOptions({
            queryKey: signalQueryKeys.list(
                normalized.category,
                normalized.limit,
                normalized.cursor ?? null,
                normalized.setId,
                normalized.area,
            ),
            queryFn: () => listSignals(normalized, options),
        });
    },
} as const;
