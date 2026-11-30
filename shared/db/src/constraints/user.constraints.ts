import type { RefinementConfig } from '@db-types/safe';

export const userConstraints = {
    displayName: {
        type: 'string',
        minLength: 1,
        maxLength: 100,

        normalize: {
            trim: true,
        },
    },

    bio: {
        type: 'string',
        minLength: 0,
        maxLength: 1000,

        normalize: {
            trim: true,
        },
    },

    email: {
        type: 'string',
        minLength: 3,
        maxLength: 320,

        normalize: {
            trim: true,
            lowercase: true,
        },

        format: 'email',
    },
} as const satisfies RefinementConfig;
