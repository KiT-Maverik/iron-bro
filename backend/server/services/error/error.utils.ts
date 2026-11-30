import { ZodError } from 'zod';

import {
    createBasicError,
    createFilteringError,
    createSortingError,
    type ApiErrorCode,
    type ApiErrorCode_Basic,
} from '@art/contracts';

import { PersistenceError } from '@lib/persistence';

export type ApiErrorDefinition =
    | ReturnType<typeof createBasicError>
    | ReturnType<typeof createFilteringError>
    | ReturnType<typeof createSortingError>;

const isApiErrorLike = (
    value: unknown,
): value is { code: ApiErrorCode; details?: Record<string, unknown>; status: number } => {
    return (
        typeof value === 'object' &&
        value !== null &&
        'code' in value &&
        typeof (value as { code?: unknown }).code === 'string' &&
        'status' in value &&
        typeof (value as { status?: unknown }).status === 'number'
    );
};

export const createNormalizedError = (error: unknown): ApiErrorDefinition => {
    if (isApiErrorLike(error)) {
        if (
            error.code === 'invalidFilters' &&
            Array.isArray(error.details?.filterableFields) &&
            error.details.filterableFields.length > 0
        ) {
            return createFilteringError(error.details.filterableFields as [string, ...string[]]);
        }

        if (
            error.code === 'invalidSorting' &&
            Array.isArray(error.details?.sortableFields) &&
            error.details.sortableFields.length > 0
        ) {
            return createSortingError(error.details.sortableFields as [string, ...string[]]);
        }

        return createBasicError(error.code as ApiErrorCode_Basic);
    }

    if (error instanceof ZodError) {
        return createBasicError('invalidPayload');
    }

    if (error instanceof PersistenceError) {
        return createBasicError('genericServer');
    }

    if (error instanceof SyntaxError && 'status' in error) {
        return createBasicError('invalidPayload');
    }

    return createBasicError('genericServer');
};
