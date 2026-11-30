import { useMemo } from 'react';

import { createSortingMuiGridSchema, paginator_MuiGrid_Schema } from '@art/contracts';
import { paginatorOptions } from '@art/db/safe';

import type { SearchParams, SearchStorage } from '../../useSearch.types';

export const useSearchStorage = ({ localStorageKey, sortableFields }: SearchParams) => {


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
                if (sortableFields) {
                    const { success, data } = createSortingMuiGridSchema(sortableFields).safeParse(parsedStorage.sorting);
                    if (success) result.sorting = data;
                }
            }

            return result;
        } catch {
            return result;
        }

    }, [localStorageKey, sortableFields]);

    return { searchStorage };
};
