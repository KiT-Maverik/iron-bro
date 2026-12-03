'use client';

import { useEffect, useState, type ReactNode } from 'react';

const mockingEnabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_ENABLE_MSW === 'true';

/** Gate client queries until the dev-only MSW worker is listening. */
export function MockingGate({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<'starting' | 'ready' | 'failed'>(mockingEnabled ? 'starting' : 'ready');

    useEffect(() => {
        if (!mockingEnabled) return;

        let mounted = true;
        void import('../../mocks/browser')
            .then(({ startBrowserMocks }) => startBrowserMocks())
            .then(() => {
                if (mounted) setStatus('ready');
            })
            .catch((error: unknown) => {
                console.error('Iron Bro development MSW failed to initialize', error);
                if (mounted) setStatus('failed');
            });
        return () => {
            mounted = false;
        };
    }, []);

    if (status === 'starting') {
        return (
            <p role="status" style={{ padding: 24 }}>
                Starting development API mocks…
            </p>
        );
    }
    if (status === 'failed') {
        return (
            <p role="alert" style={{ padding: 24 }}>
                Development API mocks failed to initialize. Check the browser console and /mockServiceWorker.js. Mock
                mode will not make unmocked requests.
            </p>
        );
    }

    return <>{children}</>;
}
