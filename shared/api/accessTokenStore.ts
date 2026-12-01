let accessToken: string | null = null;

const listeners = new Set<(token: string | null) => void>();

const notify = () => {
    for (const listener of listeners) {
        listener(accessToken);
    }
};

export const getAccessToken = (): string | null => accessToken;

export const hasAccessToken = (): boolean => Boolean(accessToken);

export const setAccessToken = (nextAccessToken: string): void => {
    accessToken = nextAccessToken;
    notify();
};

export const clearAccessToken = (): void => {
    accessToken = null;
    notify();
};

export const subscribeToAccessToken = (listener: (token: string | null) => void): (() => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};
