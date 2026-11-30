import { z } from 'zod';

import type {
    ApiErrorCode,
    ApiErrorCode_Basic,
    ApiError_PayloadSchema,
    FilteringErrorCode,
    SortingErrorCode,
} from '@types';

const basicErrorCodes: ApiErrorCode_Basic[] = [
    'invalidPayload',
    'invalidId',
    'genericClient',
    'genericServer',
    'unauthorized',
    'forbidden',
    'notFound',
    'conflict',
    'persistentStateInvalid',
] as const;

export const createApiErrorSchema = <
    TSortableFields extends readonly string[] | undefined = undefined,
    TFilterableFields extends readonly string[] | undefined = undefined,
>(
    sortableFields?: TSortableFields,
    filterableFields?: TFilterableFields,
) => {
    const rules: Omit<ApiError_PayloadSchema, 'code'> = {};
    const codesList: ApiErrorCode[] = [...basicErrorCodes];

    if (filterableFields) {
        const code: FilteringErrorCode = 'invalidFilters';
        codesList.push(code);
        rules.filterableFields = z.array(z.enum(filterableFields)).optional();
    }
    if (sortableFields) {
        const code: SortingErrorCode = 'invalidSorting';
        codesList.push(code);
        rules.sortableFields = z.array(z.enum(sortableFields)).optional();
    }

    const validation: ApiError_PayloadSchema = {
        ...rules,
        code: z.enum(codesList as [ApiErrorCode, ...ApiErrorCode[]]),
    };

    return z.object(validation);
};
