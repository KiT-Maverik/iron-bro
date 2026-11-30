import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

type CreateAxiosResponseOptions = {
    status?: number;
    statusText?: string;
};

export const createAxiosResponse = <T>(
    data: T,
    { status = 200, statusText = 'OK' }: CreateAxiosResponseOptions = {},
): AxiosResponse<T> => ({
    config: {
        headers: {},
    } as InternalAxiosRequestConfig,
    data,
    headers: {},
    status,
    statusText,
});
