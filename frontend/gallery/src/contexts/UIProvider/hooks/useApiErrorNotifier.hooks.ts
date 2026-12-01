import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AUTH_GUARD_BLOCKED_ERROR_NAME } from '@iron-bro/api-hooks';
import { apiError as ApiErrorData_Schema } from '@iron-bro/contracts';
import { isAxiosError } from 'axios';

import { globalLocale } from '@constants';

import type { ToastStateContextValue } from '../MasterToast/MasterToast.types';

const toApiErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.name === AUTH_GUARD_BLOCKED_ERROR_NAME) {
        return globalLocale.messages.authRequiredNoRequest;
    }

    if (!isAxiosError(error)) {
        return globalLocale.messages.somethingWentWrong;
    }

    const parsedErrorData = ApiErrorData_Schema.safeParse(error.response?.data);

    if (!parsedErrorData.success) {
        return globalLocale.messages.somethingWentWrong;
    }

    return parsedErrorData.data.error;
};

const isCanceledRequestError = (error: unknown): boolean => isAxiosError(error) && error.code === 'ERR_CANCELED';

/**
 * Subscribes to global TanStack cache error events and shows unified API-error toast state.
 */
export const useApiErrorNotifier = (setToastState: Dispatch<SetStateAction<ToastStateContextValue>>) => {
    const queryClient = useQueryClient();

    useEffect(() => {
        const showApiErrorToast = (message: string) => {
            setToastState({
                alertProps: {
                    severity: 'error',
                },
                alertTitleProps: {},
                content: {
                    description: message,
                    title: 'API Error',
                },
                snackbarProps: {
                    autoHideDuration: null,
                    open: true,
                },
                toastKey: Date.now(),
            });
        };

        const unsubscribeQueryCache = queryClient.getQueryCache().subscribe((event) => {
            if (event.type !== 'updated' || event.action.type !== 'error') {
                return;
            }

            if (isCanceledRequestError(event.action.error)) {
                return;
            }

            if (event.query.meta?.showErrorAlert === false) {
                return;
            }

            showApiErrorToast(toApiErrorMessage(event.action.error));
        });

        const unsubscribeMutationCache = queryClient.getMutationCache().subscribe((event) => {
            if (event.type !== 'updated' || event.action?.type !== 'error') {
                return;
            }

            if (isCanceledRequestError(event.action.error)) {
                return;
            }

            if (event.mutation.meta?.showErrorAlert === false) {
                return;
            }

            showApiErrorToast(toApiErrorMessage(event.action.error));
        });

        return () => {
            unsubscribeQueryCache();
            unsubscribeMutationCache();
        };
    }, [queryClient, setToastState]);
};
