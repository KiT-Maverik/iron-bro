import type { UseMutationOptions, UseMutationResult } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import type { ApiErrorResponse } from '@art/contracts';

export interface ShowSuccessToast {
    showSuccessToast?: boolean;
}

export type UnifiedMutationOptions<ResponsePayload, Variables, TOnMutateResult = unknown> = Omit<
    UseMutationOptions<ResponsePayload, AxiosError<ApiErrorResponse>, Variables, TOnMutateResult>,
    'mutationFn'
>;

export type UnifiedMutationResult<ResponsePayload, Variables, TOnMutateResult = unknown> = UseMutationResult<
    ResponsePayload,
    AxiosError<ApiErrorResponse>,
    Variables,
    TOnMutateResult
>;
