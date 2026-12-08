import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { DEFAULT_PAGE_SIZE, catalogFacetKeys } from '@iron-bro/contracts/api';
import type { CatalogFacetKey, GetSignal_Input, ListSignals_Input } from '@iron-bro/contracts/api';

/** Canonical, deterministic cache keys for all live public signal queries. */
export const signalQueryKeys = {
    list: (
        category: ListSignals_Input['category'],
        limit = DEFAULT_PAGE_SIZE,
        cursor: string | null = null,
        setId?: string,
        area?: ListSignals_Input['area'],
        facets: Partial<Record<CatalogFacetKey, string>> = {},
        page: number | null = null,
        sortBy: ListSignals_Input['sortBy'] = undefined,
        sortOrder: ListSignals_Input['sortOrder'] = 'asc',
    ) =>
        [
            'listSignals',
            category ?? null,
            area ?? null,
            setId ?? null,
            limit,
            cursor,
            page,
            sortBy ?? null,
            sortBy ? (sortOrder ?? 'asc') : null,
            ...catalogFacetKeys.map((key) => facets[key] ?? null),
        ] as const,
    detail: (id: GetSignal_Input['id'] | undefined) => ['getSignal', id] as const,
    statistics: (id: GetSignal_Input['id'] | undefined) => ['getSignalStatistics', id] as const,
} as const;

export type SignalQueryKey =
    | ReturnType<typeof signalQueryKeys.list>
    | ReturnType<typeof signalQueryKeys.detail>
    | ReturnType<typeof signalQueryKeys.statistics>;

export type UnifiedQueryOptions<
    ResponsePayload,
    ProcessedData = ResponsePayload,
    TQueryKey extends readonly unknown[] = SignalQueryKey,
    ErrorResponse = Error,
> = Omit<UseQueryOptions<ResponsePayload, ErrorResponse, ProcessedData, TQueryKey>, 'queryFn' | 'queryKey'>;

export type UnifiedQueryResult<ResponsePayload, TError = Error> = UseQueryResult<ResponsePayload, TError>;

/** Ranked reporter and profile queries are separate from signal category caches. */
export const reporterQueryKeys = {
    list: (limit: number, offset: number) => ['listReporters', limit, offset] as const,
    detail: (id: string, limit: number, offset: number) => ['getReporter', id, limit, offset] as const,
};
