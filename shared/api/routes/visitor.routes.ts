const signalRouteBase = 'signals';

/** Canonical visitor endpoint paths used by both API clients and backend routes. */
export const visitorRoute = {
    reporter: {
        index: 'reporters',
        getById: (publicId: string) => `reporters/${publicId}`,
    },
    signal: {
        index: signalRouteBase,
        getById: (signalId: string) => `${signalRouteBase}/${signalId}`,
        statistics: (signalId: string) => `${signalRouteBase}/${signalId}/statistics`,
    },
} as const;
