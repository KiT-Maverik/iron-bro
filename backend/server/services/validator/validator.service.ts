import type { NextFunction } from 'express';

import type { z } from 'zod';

import type { ApiErrorCode } from '@art/contracts';

import { id as id_Schema } from '@art/contracts';

import { error } from '../error/error.service.js';

type ValidationSchemas = {
    payload: z.ZodType | null;
    filters: z.ZodType | null;
    sorting: z.ZodType | null;
    id: boolean;
};

type ValidationSchemaKey = keyof ValidationSchemas;

type ValidationInput<S extends ValidationSchemas> = {
    [K in keyof S as K extends 'id' ? (S[K] extends true ? K : never) : S[K] extends z.ZodTypeAny ? K : never]: unknown;
};

type ValidationOutput<S extends ValidationSchemas> = {
    [
        K in keyof S as K extends 'id' ? (S[K] extends true ? K : never) : S[K] extends z.ZodTypeAny ? K : never
    ]: K extends 'id' ? z.output<typeof id_Schema> : z.output<Extract<S[K], z.ZodTypeAny>>;
};

type ValidationSuccess<S extends ValidationSchemas> = {
    success: true;
    data: ValidationOutput<S>;
};

type ValidationFailure = {
    success: false;
    code: ApiErrorCode;
};

type ValidationResult<S extends ValidationSchemas> = ValidationSuccess<S> | ValidationFailure;

type ValidationErrorContext<S extends ValidationSchemas> = {
    module: string;
} & (S['filters'] extends z.ZodTypeAny
    ? {
          filterableFields: readonly string[];
      }
    : {
          filterableFields?: never;
      }) &
    (S['sorting'] extends z.ZodTypeAny
        ? {
              sortableFields: readonly string[];
          }
        : {
              sortableFields?: never;
          });

const codes: Record<ValidationSchemaKey, ApiErrorCode> = {
    payload: 'invalidPayload',
    filters: 'invalidFilters',
    sorting: 'invalidSorting',
    id: 'invalidId',
} as const;

const isSchema = (schema: unknown): schema is z.ZodTypeAny =>
    schema !== null &&
    typeof schema === 'object' &&
    'safeParse' in schema &&
    typeof (schema as z.ZodTypeAny).safeParse === 'function';

const hasOwnKey = (value: object, key: PropertyKey): boolean => Object.prototype.hasOwnProperty.call(value, key);

export const validation = <S extends ValidationSchemas>(schemas: S) => {
    const validateData = (data: ValidationInput<S>): ValidationResult<S> => {
        const nextData = {} as ValidationOutput<S>;

        for (const key of Object.keys(schemas) as ValidationSchemaKey[]) {
            const hasDataKey = hasOwnKey(data, key);

            if (key === 'id') {
                if (!schemas.id) {
                    if (hasDataKey) {
                        return {
                            success: false,
                            code: 'genericServer',
                        };
                    }

                    continue;
                }

                if (!hasDataKey) {
                    return {
                        success: false,
                        code: codes[key],
                    };
                }

                const result = id_Schema.safeParse((data as Record<string, unknown>).id);

                if (!result.success) {
                    return {
                        success: false,
                        code: codes[key],
                    };
                }

                (nextData as Record<string, unknown>)[key] = result.data;

                continue;
            }

            const schema = schemas[key];

            if (!isSchema(schema)) {
                if (hasDataKey) {
                    return {
                        success: false,
                        code: 'genericServer',
                    };
                }

                continue;
            }

            if (!hasDataKey) {
                return {
                    success: false,
                    code: codes[key],
                };
            }

            const result = schema.safeParse((data as Record<string, unknown>)[key]);

            if (!result.success) {
                return {
                    success: false,
                    code: codes[key],
                };
            }

            (nextData as Record<string, unknown>)[key] = result.data;
        }

        return {
            success: true,
            data: nextData,
        };
    };

    const handleValidationError = (
        validationFailure: ValidationFailure,
        next: NextFunction,
        context: ValidationErrorContext<S>,
    ): void => {
        switch (validationFailure.code) {
            case 'invalidFilters': {
                if (!context.filterableFields) {
                    error.basic('genericServer', context.module).send(next);

                    return;
                }

                error.filtering([...context.filterableFields], context.module).send(next);

                return;
            }

            case 'invalidSorting': {
                if (!context.sortableFields) {
                    error.basic('genericServer', context.module).send(next);

                    return;
                }

                error.sorting([...context.sortableFields], context.module).send(next);

                return;
            }

            default:
                error.basic(validationFailure.code, context.module).send(next);
        }
    };

    const run = (data: ValidationInput<S>) => {
        const validationResult = validateData(data);

        const handleErrors = (next: NextFunction, context: ValidationErrorContext<S>): void => {
            if (validationResult.success) {
                return;
            }

            handleValidationError(validationResult, next, context);
        };

        return {
            validationResult,
            handleErrors,
        } as const;
    };

    return {
        run,
    } as const;
};
