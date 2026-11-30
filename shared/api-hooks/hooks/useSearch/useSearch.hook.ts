import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Paginator_QueryParams } from '@art/db/safe/types';

import type { SearchParams, SearchStorage } from './useSearch.types';
import { createSortingMuiGridSchema, paginator_MuiGrid_Schema } from '@art/contracts';
import { paginatorOptions } from '@art/db/safe';

type SearchQueryParams = Paginator_QueryParams;

export const useSearch = ({ localStorageKey, sortableFields }: SearchParams) => {
    const sortingSchema = useMemo(() => {
        if (sortableFields) return createSortingMuiGridSchema(sortableFields)
    }, [sortableFields]);

    const searchStorage = useMemo<SearchStorage>(() => {
        const result: SearchStorage = {
            paginator: {
                page: 1,
                pageSize: paginatorOptions.defaults.limit,
            },
            sorting: [],
        };

        if (!localStorageKey || typeof window === 'undefined') {
            return result;
        }

        const rawValue = window.localStorage.getItem(localStorageKey);

        if (!rawValue) {
            return result;
        }

        try {
            const parsedStorage: SearchStorage = JSON.parse(rawValue);
            {
                const { success, data } = paginator_MuiGrid_Schema.safeParse(parsedStorage.paginator);
                if (success) result.paginator = data;
            }
            {
                if (sortableFields && sortingSchema) {
                    const { success, data } = sortingSchema.safeParse(parsedStorage.sorting);
                    if (success) result.sorting = data;
                }
            }

            return result;
        } catch {
            return result;
        }
    }, [localStorageKey, sortableFields, sortingSchema]);

    const [paginationModel, setPaginationModel] = useState<SearchStorage['paginator']>(searchStorage.paginator);
    const [sortingModel, setSortingModel] = useState<SearchStorage['sorting']>(searchStorage.sorting);

    useEffect(() => {
        if (!localStorageKey || typeof window === 'undefined') {
            return;
        }

        const storeToSave: SearchStorage = {
            paginator: paginationModel,
            sorting: sortingModel,
        };

        window.localStorage.setItem(localStorageKey, JSON.stringify(storeToSave));
    }, [localStorageKey, paginationModel, sortingModel]);

    const createQuery = useCallback((): SearchQueryParams => {
        return {
            limit: paginationModel.pageSize.toString() as SearchQueryParams['limit'],
            offset: (paginationModel.page * paginationModel.pageSize).toString() as SearchQueryParams['offset'],
        };
    }, [paginationModel]);

    return {
        search: {
            paginationModel,
            setPaginationModel,
            sortingModel,
            setSortingModel,
            createQuery,
        },
    };
};

void useSearch;
