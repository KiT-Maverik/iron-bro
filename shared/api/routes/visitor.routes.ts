const signalRouteBase = 'signals';

/** Canonical visitor endpoint paths used by both API clients and backend routes. */
export const visitorRoute = {
    set: { index: 'sets', getById: (id: string) => `sets/${id}`, analytics: (id: string) => `sets/${id}/analytics` },
    book: { index: 'books', getBySlug: (slug: string) => `books/${slug}` },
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
