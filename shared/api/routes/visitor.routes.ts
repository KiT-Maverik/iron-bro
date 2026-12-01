const signalRouteBase = 'signals';

/** Canonical visitor endpoint paths used by both API clients and backend routes. */
export const visitorRoute = {
    signal: {
        index: signalRouteBase,
        getById: (signalId: string) => `${signalRouteBase}/${signalId}`,
        statistics: (signalId: string) => `${signalRouteBase}/${signalId}/statistics`,
    },
} as const;
