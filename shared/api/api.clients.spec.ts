import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import * as tokenStore from './accessTokenStore';

describe('api.clients', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        tokenStore.clearAccessToken();
    });

    describe('API Module Configuration', () => {
        it('should have API client exports', async () => {
            const apiClients = await import('./api.clients');
            expect(apiClients.visitorApi).toBeDefined();
            expect(apiClients.authApi).toBeDefined();
            expect(apiClients.userApi).toBeDefined();
            expect(apiClients.adminApi).toBeDefined();
        });
    });

    describe('Public vs Protected Clients', () => {
        it('should have visitorApi for public access', async () => {
            const apiClients = await import('./api.clients');
            expect(apiClients.visitorApi).toBeDefined();
            expect(apiClients.visitorApi.defaults.baseURL).toContain('/api/visitor');
            expect(apiClients.visitorApi.defaults.withCredentials).toBe(true);
        });

        it('should have authApi for authentication', async () => {
            const apiClients = await import('./api.clients');
            expect(apiClients.authApi).toBeDefined();
            expect(apiClients.authApi.defaults.baseURL).toContain('/api/auth');
            expect(apiClients.authApi.defaults.withCredentials).toBe(true);
        });

        it('should have userApi for authenticated user operations', async () => {
            const apiClients = await import('./api.clients');
            expect(apiClients.userApi).toBeDefined();
            expect(apiClients.userApi.defaults.baseURL).toContain('/api/user');
            expect(apiClients.userApi.defaults.withCredentials).toBe(true);
        });

        it('should have adminApi for admin operations', async () => {
            const apiClients = await import('./api.clients');
            expect(apiClients.adminApi).toBeDefined();
            expect(apiClients.adminApi.defaults.baseURL).toContain('/api/admin');
            expect(apiClients.adminApi.defaults.withCredentials).toBe(true);
        });
    });

    describe('getPublicReadApi', () => {
        it('should return visitorApi when no access token', async () => {
            const apiClients = await import('./api.clients');
            tokenStore.clearAccessToken();
            expect(apiClients.getPublicReadApi()).toBe(apiClients.visitorApi);
        });

        it('should return userApi when access token is set', async () => {
            const apiClients = await import('./api.clients');
            tokenStore.setAccessToken('test-token');
            expect(apiClients.getPublicReadApi()).toBe(apiClients.userApi);
        });

        it('should switch between visitor and user API based on token', async () => {
            const apiClients = await import('./api.clients');

            // Start without token
            tokenStore.clearAccessToken();
            expect(apiClients.getPublicReadApi()).toBe(apiClients.visitorApi);

            // Set token
            tokenStore.setAccessToken('auth-token');
            expect(apiClients.getPublicReadApi()).toBe(apiClients.userApi);

            // Clear token
            tokenStore.clearAccessToken();
            expect(apiClients.getPublicReadApi()).toBe(apiClients.visitorApi);
        });
    });

    describe('API Module Isolation', () => {
        it('should have independent base URLs for each module', async () => {
            const apiClients = await import('./api.clients');

            const visitorUrl = apiClients.visitorApi.defaults.baseURL || '';
            const authUrl = apiClients.authApi.defaults.baseURL || '';
            const userUrl = apiClients.userApi.defaults.baseURL || '';
            const adminUrl = apiClients.adminApi.defaults.baseURL || '';

            expect(visitorUrl).toContain('/api/visitor');
            expect(authUrl).toContain('/api/auth');
            expect(userUrl).toContain('/api/user');
            expect(adminUrl).toContain('/api/admin');

            // URLs should be different
            expect(visitorUrl).not.toBe(authUrl);
            expect(authUrl).not.toBe(userUrl);
            expect(userUrl).not.toBe(adminUrl);
        });

        it('should maintain separate client instances', async () => {
            const apiClients = await import('./api.clients');

            expect(apiClients.visitorApi).not.toBe(apiClients.authApi);
            expect(apiClients.authApi).not.toBe(apiClients.userApi);
            expect(apiClients.userApi).not.toBe(apiClients.adminApi);
            expect(apiClients.visitorApi).not.toBe(apiClients.adminApi);
        });
    });

    describe('Interceptor Configuration', () => {
        it('all clients should have request interceptors', async () => {
            const apiClients = await import('./api.clients');

            expect(apiClients.visitorApi.interceptors.request).toBeDefined();
            expect(apiClients.authApi.interceptors.request).toBeDefined();
            expect(apiClients.userApi.interceptors.request).toBeDefined();
            expect(apiClients.adminApi.interceptors.request).toBeDefined();
        });

        it('protected clients should have response interceptors', async () => {
            const apiClients = await import('./api.clients');

            // Protected clients (auth, user, admin) have response interceptors for token refresh
            expect(apiClients.authApi.interceptors.response).toBeDefined();
            expect(apiClients.userApi.interceptors.response).toBeDefined();
            expect(apiClients.adminApi.interceptors.response).toBeDefined();
        });

        it('all clients should use withCredentials', async () => {
            const apiClients = await import('./api.clients');

            expect(apiClients.visitorApi.defaults.withCredentials).toBe(true);
            expect(apiClients.authApi.defaults.withCredentials).toBe(true);
            expect(apiClients.userApi.defaults.withCredentials).toBe(true);
            expect(apiClients.adminApi.defaults.withCredentials).toBe(true);
        });
    });

    describe('Token Management Integration', () => {
        it('should react to token changes', async () => {
            const apiClients = await import('./api.clients');

            // Initial state - no token
            expect(apiClients.getPublicReadApi()).toBe(apiClients.visitorApi);

            // After login
            tokenStore.setAccessToken('new-auth-token');
            expect(apiClients.getPublicReadApi()).toBe(apiClients.userApi);

            // After token refresh
            tokenStore.setAccessToken('refreshed-token');
            expect(apiClients.getPublicReadApi()).toBe(apiClients.userApi);

            // After logout
            tokenStore.clearAccessToken();
            expect(apiClients.getPublicReadApi()).toBe(apiClients.visitorApi);
        });
    });

    describe('Axios Configuration', () => {
        it('should set correct defaults for all clients', async () => {
            const apiClients = await import('./api.clients');

            const clients = [
                apiClients.visitorApi,
                apiClients.authApi,
                apiClients.userApi,
                apiClients.adminApi,
            ];

            clients.forEach((client) => {
                expect(client.defaults).toBeDefined();
                expect(client.defaults.withCredentials).toBe(true);
                expect(client.defaults.baseURL).toBeDefined();
                expect(typeof client.defaults.baseURL).toBe('string');
                expect(client.defaults.baseURL).toMatch(/\/api\/\w+/);
            });
        });
    });

    describe('API Extensibility', () => {
        it('should support future module additions', async () => {
            // Verify the pattern is consistent for extensibility
            const apiClients = await import('./api.clients');

            const modules = [
                { client: apiClients.visitorApi, module: 'visitor' },
                { client: apiClients.authApi, module: 'auth' },
                { client: apiClients.userApi, module: 'user' },
                { client: apiClients.adminApi, module: 'admin' },
            ];

            modules.forEach(({ client, module }) => {
                expect(client.defaults.baseURL).toContain(`/api/${module}`);
                expect(client.interceptors).toBeDefined();
                expect(client.interceptors.request).toBeDefined();
            });
        });
    });
});

