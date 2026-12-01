export const userRoute = {
    art: {
        index: `arts`,
        getById: (artId: string) => `arts/${artId}`,
    },
    product: {
        index: `products`,
        getById: (productId: string) => `products/${productId}`,
    },
    user: {
        index: `users`,
        getById: (userId: string) => `users/${userId}`,
    },
    me: {
        password: `me/password`,
        like: {
            art: {
                index: `me/likes/arts`,
                getById: (artId: string) => `me/likes/arts/${artId}`,
            },
            product: {
                index: `me/likes/products`,
                getById: (productId: string) => `me/likes/products/${productId}`,
            },
        },
    },
    offer: {
        index: `offers`,
        getById: (offerId: string) => `offers/${offerId}`,
    },
    proposition: {
        index: `propositions`,
        getById: (propositionId: string) => `propositions/${propositionId}`,
        note: {
            index: (propositionId: string) => `propositions/${propositionId}/notes`,
            getById: (noteId: string) => `propositions/notes/${noteId}`,
        },
    },
} as const;
