import { setupWorker } from 'msw/browser';
import { signalHandlers } from './handlers';

const worker = setupWorker(...signalHandlers);
let starting: Promise<void> | undefined;

export function startBrowserMocks(): Promise<void> {
    // React Strict Mode may mount the provider twice; register only once.
    starting ??= worker
        .start({
            serviceWorker: { url: '/mockServiceWorker.js' },
            onUnhandledRequest: 'bypass',
            quiet: true,
        })
        .then(() => undefined)
        .catch((error: unknown) => {
            starting = undefined;
            throw error;
        });
    return starting;
}
