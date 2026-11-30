import { type NextFunction } from 'express';

import {
    createBasicError,
    createFilteringError,
    createSortingError,
    type ApiErrorCode,
    type ApiErrorCode_Basic,
} from '@art/contracts';

import { createNormalizedError } from './error.utils.js';
import { logger } from '../logger/logger.service.js';

type ApiErrorDefinition =
    | ReturnType<typeof createBasicError>
    | ReturnType<typeof createFilteringError>
    | ReturnType<typeof createSortingError>;

class ApiErrorRuntime extends Error {
    public readonly status: number;
    public readonly code: ApiErrorCode;
    public readonly details?: Record<string, unknown>;

    constructor(definition: ApiErrorDefinition) {
        const { statusCode, payload } = definition;
        const { code, ...details } = payload;

        super(code);
        this.name = 'ApiErrorRuntime';
        this.status = statusCode;
        this.code = code;
        this.details = Object.keys(details).length > 0 ? details : undefined;
    }
}

const createErrorActions = (definition: ApiErrorDefinition, module: string, context?: { stage?: string; details?: Record<string, unknown> }) => {
    const apiError = new ApiErrorRuntime(definition);
    logger.sendReport(module, apiError, context);

    return {
        error: apiError,
        send: (next: NextFunction): void => {
            next(apiError);
        },
        throw: (): never => {
            throw apiError;
        },
    } as const;
};

export const error = {
    basic: (code: ApiErrorCode_Basic, module: string, context?: { stage?: string; details?: Record<string, unknown> }) => createErrorActions(createBasicError(code), module, context),

    server: (code: ApiErrorCode_Basic, module: string, context?: { stage?: string; details?: Record<string, unknown> }) => createErrorActions(createBasicError(code), module, context),

    normalization: (unknownError: unknown, module: string, context?: { stage?: string; details?: Record<string, unknown> }) =>
        createErrorActions(createNormalizedError(unknownError), module, context),

    filtering: (filterableFields: string[], module: string, context?: { stage?: string; details?: Record<string, unknown> }) =>
        createErrorActions(createFilteringError(filterableFields as [string, ...string[]]), module, context),

    sorting: (sortableFields: string[], module: string, context?: { stage?: string; details?: Record<string, unknown> }) =>
        createErrorActions(createSortingError(sortableFields as [string, ...string[]]), module, context),
} as const;

