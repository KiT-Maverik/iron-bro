import { useCallback } from 'react';

export const useSortableFields = <TFields extends readonly unknown[]>(fields: TFields) => {
    const list = fields;

    const isSortable = useCallback((key: unknown) => list.includes(key as TFields[number]), [list]);

    return {
        sortableFields: {
            isSortable,
            list,
        },
    };
};
