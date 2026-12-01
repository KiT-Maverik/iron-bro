const signalRouteBase = 'signals';

export const visitorRoute = {
    art: {
        index: `arts`,
        getById: (artId: string) => `arts/${artId}`,
        signal: {
        index: signalRouteBase,
        getById: (signalId: string) => `${signalRouteBase}/${signalId}`,
    },
    product: {
            index: (artId: string) => `arts/${artId}/products`,
            getById: (productId: string) => `products/${productId}`,
        },
    },
    user: {
        index: `users`,
        getById: (userId: string) => `users/${userId}`,
    },
    product: {
        index: `products`,
        getById: (productId: string) => `products/${productId}`,
    },
} as const;
