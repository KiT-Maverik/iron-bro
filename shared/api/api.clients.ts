import axios, {
    AxiosHeaders,
    AxiosError,
    type AxiosInstance,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios';

import { refreshSession_ResponsePayload, type RefreshSession_ResponsePayload } from '@art/contracts';

import { apiModule } from '@constants';
import { authRoute } from '@routes';
import type { ApiModule } from '@types';

import { getAccessToken, clearAccessToken, setAccessToken } from './accessTokenStore';

declare module 'axios' {
    export interface AxiosRequestConfig<D = any> {
        skipAuthRefresh?: boolean;
        skipAuthorization?: boolean;
        _retry?: boolean;
    }
}

const getApiBaseUrl = (module: ApiModule): string => {
    // Check for browser environment
    if (typeof window !== 'undefined') {
        return (process.env[`NEXT_PUBLIC_${module.toUpperCase()}_API_URL`] ||
            process.env.NEXT_PUBLIC_API_BASE_URL || '') + apiModule[module];
    }
    // Server-side (Next.js server)
    return (process.env[`NEXT_PUBLIC_${module.toUpperCase()}_API_URL`] ||
        process.env.NEXT_PUBLIC_API_BASE_URL || '') + apiModule[module];
};

const setAuthorizationHeader = (
    config: InternalAxiosRequestConfig,
    accessToken: string,
): InternalAxiosRequestConfig => {
    if (typeof config.headers?.set === 'function') {
        config.headers.set('Authorization', `Bearer ${accessToken}`);
        return config;
    }

    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', `Bearer ${accessToken}`);
    config.headers = headers;

    return config;
};

const isRefreshEligibleError = (error: AxiosError): boolean => {
    const request = error.config;

    if (!request || request._retry || request.skipAuthRefresh) {
        return false;
    }

    if (error.response?.status !== 401) {
        return false;
    }

    const requestUrl = request.url ?? '';

    return ![
        authRoute.login,
        authRoute.logout,
        authRoute.refreshSession,
        authRoute.register,
    ].some((route) => requestUrl.includes(route));
};

const createBaseClient = (baseURL: string): AxiosInstance =>
    axios.create({
        baseURL,
        withCredentials: true,
    });

// Public API Client (no authentication required)
const createPublicApiClient = (baseURL: string): AxiosInstance => createBaseClient(baseURL);

// Protected API Client (authentication required)
const createProtectedApiClient = (baseURL: string) => {
    const refreshClient = createBaseClient(baseURL);
    const client = createBaseClient(baseURL);
    let refreshPromise: Promise<string | null> | null = null;

    client.interceptors.request.use((config) => {
        if (config.skipAuthorization) {
            return config;
        }

        const accessToken = getAccessToken();

        if (!accessToken) {
            return config;
        }

        return setAuthorizationHeader(config, accessToken);
    });

    client.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            if (!isRefreshEligibleError(error)) {
                throw error;
            }

            const originalRequest = error.config as InternalAxiosRequestConfig;
            originalRequest._retry = true;

            refreshPromise ??= refreshClient
                .post<RefreshSession_ResponsePayload>(authRoute.refreshSession)
                .then((response: AxiosResponse<RefreshSession_ResponsePayload>) => {
                    const payload = refreshSession_ResponsePayload.parse(response.data);
                    setAccessToken(payload.accessToken);
                    return payload.accessToken;
                })
                .catch((refreshError) => {
                    clearAccessToken();
                    throw refreshError;
                })
                .finally(() => {
                    refreshPromise = null;
                });

            const refreshedAccessToken = await refreshPromise;

            if (!refreshedAccessToken) {
                clearAccessToken();
                throw error;
            }

            return client.request(setAuthorizationHeader(originalRequest, refreshedAccessToken));
        },
    );

    return client;
};

// Public API Clients
export const visitorApi = createPublicApiClient(getApiBaseUrl('visitor'));

// Protected API Clients (one per module)
export const authApi = createProtectedApiClient(getApiBaseUrl('auth'));
export const userApi = createProtectedApiClient(getApiBaseUrl('user'));
export const adminApi = createProtectedApiClient(getApiBaseUrl('admin'));

// Utility function to get appropriate API client based on authentication status
export const getPublicReadApi = (): AxiosInstance => (getAccessToken() ? userApi : visitorApi);
