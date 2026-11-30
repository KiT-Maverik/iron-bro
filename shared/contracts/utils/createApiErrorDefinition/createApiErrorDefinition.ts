import type { LiteralStringTuple } from '@art/db/safe/types';

import type {
    ApiErrorCode_Basic,
    ApiError,
    ApiError_PayloadBasic,
    ApiError_PayloadFiltering,
    ApiError_PayloadSorting,
    ApiError_Metadata,
} from '@types';

const basicErrorsMap: Record<ApiErrorCode_Basic, ApiError_Metadata> = {
    invalidPayload: {
        statusCode: 400,
    },
    invalidId: {
        statusCode: 400,
    },
    genericClient: {
        statusCode: 400,
    },
    genericServer: {
        statusCode: 500,
    },
    persistentStateInvalid: {
        statusCode: 500,
    },
    unauthorized: {
        statusCode: 401,
    },
    forbidden: {
        statusCode: 403,
    },
    notFound: {
        statusCode: 404,
    },
    conflict: {
        statusCode: 409,
    },
} as const;

export const createBasicError = <TCode extends ApiErrorCode_Basic>(code: TCode) => {
    const result: ApiError<ApiError_PayloadBasic> = {
        statusCode: basicErrorsMap[code].statusCode,
        payload: {
            code,
        },
    };
    return result;
};

export const createFilteringError = <TFields extends LiteralStringTuple>(filterableFields: TFields) => {
    const result: ApiError<ApiError_PayloadFiltering<TFields>> = {
        statusCode: 400,
        payload: {
            code: 'invalidFilters',
            filterableFields,
        },
    };
    return result;
};

export const createSortingError = <TFields extends LiteralStringTuple>(sortableFields: TFields) => {
    const result: ApiError<ApiError_PayloadSorting<TFields>> = {
        statusCode: 400,
        payload: {
            code: 'invalidSorting',
            sortableFields,
        },
    };
    return result;
};
