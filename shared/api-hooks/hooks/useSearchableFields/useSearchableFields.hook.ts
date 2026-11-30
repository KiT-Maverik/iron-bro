import { useCallback } from 'react';

export const useSearchableFields = <TFields extends readonly unknown[]>(fields: TFields) => {
    const list = fields;

    const isSearchable = useCallback((key: unknown) => list.includes(key as TFields[number]), [list]);

    return {
        searchableFields: {
            isSearchable,
            list,
        },
    };
};
