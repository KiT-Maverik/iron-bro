export const page = {
    art: {
        create: '/art/create',
        details: (artId: string = ':artId') => `/art/${artId}`,
        edit: (artId: string = ':artId') => `/art/${artId}/edit`,
        list: '/arts',
    },
} as const;
