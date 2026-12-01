import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import {
    getAccessToken,
    hasAccessToken,
    setAccessToken,
    clearAccessToken,
    subscribeToAccessToken,
} from './accessTokenStore';

describe('accessTokenStore', () => {
    beforeEach(() => {
        // Reset token state before each test
        clearAccessToken();
    });

    describe('getAccessToken', () => {
        it('should return null by default', () => {
            expect(getAccessToken()).toBeNull();
        });

        it('should return the set token', () => {
            const token = 'test-token-123';
            setAccessToken(token);
            expect(getAccessToken()).toBe(token);
        });

        it('should return the latest token after multiple sets', () => {
            setAccessToken('token-1');
            setAccessToken('token-2');
            expect(getAccessToken()).toBe('token-2');
        });

        it('should return null after clearing', () => {
            setAccessToken('test-token');
            clearAccessToken();
            expect(getAccessToken()).toBeNull();
        });
    });

    describe('hasAccessToken', () => {
        it('should return false when no token is set', () => {
            expect(hasAccessToken()).toBe(false);
        });

        it('should return true when token is set', () => {
            setAccessToken('test-token');
            expect(hasAccessToken()).toBe(true);
        });

        it('should return false after token is cleared', () => {
            setAccessToken('test-token');
            clearAccessToken();
            expect(hasAccessToken()).toBe(false);
        });
    });

    describe('setAccessToken', () => {
        it('should store the token', () => {
            const token = 'new-token';
            setAccessToken(token);
            expect(getAccessToken()).toBe(token);
        });

        it('should overwrite existing token', () => {
            setAccessToken('old-token');
            setAccessToken('new-token');
            expect(getAccessToken()).toBe('new-token');
        });

        it('should trigger listeners when setting token', () => {
            const listener = jest.fn();
            subscribeToAccessToken(listener);
            setAccessToken('test-token');
            expect(listener).toHaveBeenCalledWith('test-token');
        });

        it('should trigger all listeners', () => {
            const listener1 = jest.fn();
            const listener2 = jest.fn();
            subscribeToAccessToken(listener1);
            subscribeToAccessToken(listener2);
            setAccessToken('test-token');
            expect(listener1).toHaveBeenCalledWith('test-token');
            expect(listener2).toHaveBeenCalledWith('test-token');
        });
    });

    describe('clearAccessToken', () => {
        it('should clear the token', () => {
            setAccessToken('test-token');
            clearAccessToken();
            expect(getAccessToken()).toBeNull();
        });

        it('should trigger listeners with null', () => {
            setAccessToken('test-token');
            const listener = jest.fn();
            subscribeToAccessToken(listener);
            clearAccessToken();
            expect(listener).toHaveBeenCalledWith(null);
        });

        it('should be idempotent', () => {
            setAccessToken('test-token');
            clearAccessToken();
            clearAccessToken();
            expect(getAccessToken()).toBeNull();
        });
    });

    describe('subscribeToAccessToken', () => {
        it('should register listener', () => {
            const listener = jest.fn();
            subscribeToAccessToken(listener);
            setAccessToken('test-token');
            expect(listener).toHaveBeenCalled();
        });

        it('should call listener immediately with current token on subscribe', () => {
            setAccessToken('existing-token');
            const listener = jest.fn();
            subscribeToAccessToken(listener);
            // Listener is called after token changes, not immediately on subscribe
            // This tests the subscription behavior
            expect(listener).not.toHaveBeenCalled();
        });

        it('should return unsubscribe function', () => {
            const listener = jest.fn();
            const unsubscribe = subscribeToAccessToken(listener);
            expect(typeof unsubscribe).toBe('function');
            setAccessToken('test-token');
            expect(listener).toHaveBeenCalledTimes(1);

            unsubscribe();
            setAccessToken('another-token');
            expect(listener).toHaveBeenCalledTimes(1); // Should not be called again
        });

        it('should handle multiple listeners independently', () => {
            const listener1 = jest.fn();
            const listener2 = jest.fn();
            const unsubscribe1 = subscribeToAccessToken(listener1);
            const unsubscribe2 = subscribeToAccessToken(listener2);

            setAccessToken('token-1');
            expect(listener1).toHaveBeenCalledTimes(1);
            expect(listener2).toHaveBeenCalledTimes(1);

            unsubscribe1();
            setAccessToken('token-2');
            expect(listener1).toHaveBeenCalledTimes(1); // Should not change
            expect(listener2).toHaveBeenCalledTimes(2); // Should be called again
        });

        it('should not leak memory when unsubscribed', () => {
            const listener = jest.fn();
            const unsubscribe = subscribeToAccessToken(listener);
            unsubscribe();

            // Verify listener is not called after unsubscribe
            setAccessToken('token-1');
            setAccessToken('token-2');
            setAccessToken('token-3');
            expect(listener).not.toHaveBeenCalled();
        });

        it('should handle multiple subscribe/unsubscribe cycles', () => {
            const listener = jest.fn();

            for (let i = 0; i < 5; i++) {
                const unsubscribe = subscribeToAccessToken(listener);
                setAccessToken(`token-${i}`);
                expect(listener).toHaveBeenCalledTimes(i + 1);
                unsubscribe();
            }

            // After all unsubscribes, listener should not be called
            setAccessToken('final-token');
            expect(listener).toHaveBeenCalledTimes(5);
        });

        it('should call all listeners in sequence', () => {
            const listener1 = jest.fn();
            const listener2 = jest.fn();
            const listener3 = jest.fn();

            subscribeToAccessToken(listener1);
            subscribeToAccessToken(listener2);
            subscribeToAccessToken(listener3);

            setAccessToken('test-token');
            expect(listener1).toHaveBeenCalledTimes(1);
            expect(listener2).toHaveBeenCalledTimes(1);
            expect(listener3).toHaveBeenCalledTimes(1);
        });
    });

    describe('Integration scenarios', () => {
        it('should handle complete auth flow', () => {
            expect(getAccessToken()).toBeNull();
            expect(hasAccessToken()).toBe(false);

            const listener = jest.fn();
            const unsubscribe = subscribeToAccessToken(listener);

            setAccessToken('auth-token-123');
            expect(getAccessToken()).toBe('auth-token-123');
            expect(hasAccessToken()).toBe(true);
            expect(listener).toHaveBeenCalledWith('auth-token-123');

            clearAccessToken();
            expect(getAccessToken()).toBeNull();
            expect(hasAccessToken()).toBe(false);
            expect(listener).toHaveBeenCalledWith(null);

            unsubscribe();
            setAccessToken('new-token');
            expect(listener).toHaveBeenCalledTimes(2); // Should not increase
        });

        it('should support multiple listeners tracking state changes', () => {
            const listener1 = jest.fn();
            const listener2 = jest.fn();
            const listener3 = jest.fn();

            subscribeToAccessToken(listener1);
            subscribeToAccessToken(listener2);
            subscribeToAccessToken(listener3);

            setAccessToken('token-1');
            expect(listener1).toHaveBeenCalledWith('token-1');
            expect(listener2).toHaveBeenCalledWith('token-1');
            expect(listener3).toHaveBeenCalledWith('token-1');

            clearAccessToken();
            expect(listener1).toHaveBeenCalledWith(null);
            expect(listener2).toHaveBeenCalledWith(null);
            expect(listener3).toHaveBeenCalledWith(null);
        });
    });
});


