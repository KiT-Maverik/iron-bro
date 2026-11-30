import { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { SortDirection } from '@art/db/safe/types';

import type { QueryKey } from '@types';
import { createSortParamsKey } from '@utils';

import { compareValues } from './useClientSideSorting.utils';

type SortParams = {
    sortBy: string;
    sortDirection: SortDirection;
};

type EntitySortParams<Entity extends Record<string, unknown>, SortBy extends keyof Entity & string> = Omit<
    SortParams,
    'sortBy'
> & {
    sortBy: SortBy;
};

export const useClientSideSorting = <Entity extends Record<string, unknown>, SortBy extends keyof Entity & string>(
    queryKey: readonly [QueryKey, ...unknown[]],
    defaults: EntitySortParams<Entity, SortBy>,
) => {
    const queryClient = useQueryClient();

    const sortParamsCacheKey = useMemo(() => createSortParamsKey(queryKey), [queryKey]);
    const defaultsSnapshot = useMemo(
        () => ({
            sortBy: defaults.sortBy,
            sortDirection: defaults.sortDirection,
        }),
        [defaults.sortBy, defaults.sortDirection],
    );

    useEffect(() => {
        const cachedSortParams = queryClient.getQueryData<EntitySortParams<Entity, SortBy>>(sortParamsCacheKey);

        if (!cachedSortParams) {
            queryClient.setQueryData<EntitySortParams<Entity, SortBy>>(sortParamsCacheKey, defaultsSnapshot);
        }
    }, [defaultsSnapshot, queryClient, sortParamsCacheKey]);

    const sort = useCallback(
        (sortBy: SortBy, sortDirection: SortDirection) => {
            queryClient.setQueryData<Entity[]>(queryKey, (currentList: Entity[] | undefined) => {
                const list = [...(currentList ?? [])];

                list.sort((left, right) => {
                    const result = compareValues(left[sortBy], right[sortBy]);
                    return sortDirection === 'ASC' ? result : -result;
                });

                return list;
            });

            queryClient.setQueryData<EntitySortParams<Entity, SortBy>>(sortParamsCacheKey, {
                sortBy,
                sortDirection,
            });
        },
        [queryClient, queryKey, sortParamsCacheKey],
    );

    const sortParamsQuery = useQuery({
        queryKey: sortParamsCacheKey,
        queryFn: () => defaultsSnapshot,
        initialData: defaultsSnapshot,
        staleTime: Infinity,
    });

    return {
        sort,
        sortParams: sortParamsQuery.data,
    };
};
