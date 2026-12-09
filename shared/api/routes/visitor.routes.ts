const signalRouteBase = 'signals';

/** Canonical visitor endpoint paths used by both API clients and backend routes. */
export const visitorRoute = {
    set: { index: 'sets', getById: (id: string) => `sets/${id}` },
    reporter: {
        index: 'reporters',
        getById: (publicId: string) => `reporters/${publicId}`,
    },
    signal: {
        index: signalRouteBase,
        getById: (signalId: string) => `${signalRouteBase}/${signalId}`,
        getRevision: (signalId: string, revisionNumber: string | number) =>
            `${signalRouteBase}/${signalId}/revisions/${revisionNumber}`,
        statistics: (signalId: string) => `${signalRouteBase}/${signalId}/statistics`,
    },
} as const;
