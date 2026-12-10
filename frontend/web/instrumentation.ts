/**
 * Next.js runs this once per Node server runtime, before accepting requests.
 * Normal dev/start/build never enable MSW; only app:start:dev:msw opts in.
 */
export async function register() {
    if (
        process.env.NEXT_RUNTIME === 'nodejs' &&
        process.env.NODE_ENV === 'development' &&
        process.env.IRON_BRO_MSW_NODE === 'true'
    ) {
        const { startNodeMocks } = await import('./mocks/node');
        startNodeMocks();
    }
}
