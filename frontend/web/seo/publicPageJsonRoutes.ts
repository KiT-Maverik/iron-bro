/**
 * Human URLs that have an explicitly public, agent-readable JSON representation.
 * Keep this allowlist narrow: authenticated review pages and MCP are never rewritable.
 */
export const publicPageJsonRoutes = [
    { source: '/', id: 'home' },
    { source: '/about', id: 'about' },
    { source: '/qa', id: 'qa' },
    { source: '/use-cases', id: 'use-cases' },
    { source: '/build-for-good', id: 'build-for-good' },
    { source: '/donate', id: 'donate' },
    { source: '/report', id: 'report' },
    { source: '/benchmarks', id: 'benchmarks' },
    { source: '/signals', id: 'signals' },
    { source: '/sets', id: 'sets' },
] as const;

export const publicPageJsonDynamicRoutes = [
    { source: '/signals/:slug', destination: '/api/page-json/signals/:slug?iAmIronBro=true' },
    { source: '/sets/:slug', destination: '/api/page-json/sets/:slug?iAmIronBro=true' },
    { source: '/benchmarks/:type', destination: '/api/page-json/benchmarks/:type?iAmIronBro=true' },
    { source: '/benchmarks/:type/:reportId', destination: '/api/page-json/benchmarks/:type/:reportId?iAmIronBro=true' },
] as const;

export const AGENT_JSON_QUERY = 'iAmIronBro';

export function publicPageJsonRewrites() {
    const has = [{ type: 'query' as const, key: AGENT_JSON_QUERY, value: 'true' }];
    return [
        ...publicPageJsonRoutes.map(({ source, id }) => ({
            source,
            destination: '/api/page-json/' + id + '?iAmIronBro=true',
            has,
        })),
        ...publicPageJsonDynamicRoutes.map(({ source, destination }) => ({
            source,
            destination,
            has,
        })),
    ];
}
