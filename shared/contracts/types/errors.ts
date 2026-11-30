import type { ZodTypeAny } from 'zod';

export type ValidationErrorCode = 'invalidPayload' | 'invalidId';

export type ClientErrorCode = 'genericClient' | 'unauthorized' | 'forbidden' | 'notFound' | 'conflict';

export type ServerErrorCode = 'genericServer' | 'persistentStateInvalid';

export type FilteringErrorCode = 'invalidFilters';

export type SortingErrorCode = 'invalidSorting';

export type ApiErrorCode_Basic = ValidationErrorCode | ClientErrorCode | ServerErrorCode;
export type ApiErrorCode_WithCustomFields = FilteringErrorCode | SortingErrorCode;
export type ApiErrorCode = ApiErrorCode_Basic | ApiErrorCode_WithCustomFields;

export type ApiError_Metadata = {
    statusCode: number;
};

// Basic error payload
export type ApiError_PayloadBasic = {
    code: ApiErrorCode_Basic;
};

// Filtering error payload
export type ApiError_PayloadFiltering<TFields extends readonly string[]> = {
    code: FilteringErrorCode;
    filterableFields: TFields;
};

// Sorting error payload
export type ApiError_PayloadSorting<TFields extends readonly string[]> = {
    code: SortingErrorCode;
    sortableFields: TFields;
};

// Union of all possible API error payloads
export type ApiError_Payload =
    ApiError_PayloadBasic | ApiError_PayloadFiltering<readonly string[]> | ApiError_PayloadSorting<readonly string[]>;

// Generic ApiError accepting only defined payload types
export type ApiError<TPayload extends ApiError_Payload = ApiError_PayloadBasic> = ApiError_Metadata & {
    payload: TPayload;
};

type ApiError_PayloadSchemaFields = Pick<ApiError_PayloadBasic, 'code'> &
    Partial<Pick<ApiError_PayloadFiltering<readonly string[]>, 'filterableFields'>> &
    Partial<Pick<ApiError_PayloadSorting<readonly string[]>, 'sortableFields'>>;

// Schema type for API error payloads - validates structure matches payload types
export type ApiError_PayloadSchema = {
    [K in keyof ApiError_PayloadSchemaFields]: ZodTypeAny;
};
