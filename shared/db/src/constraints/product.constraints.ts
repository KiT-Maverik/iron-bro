import type { RefinementConfig } from '@db-types/safe';

export const productConstraints = {
    title: {
        type: 'string',
        minLength: 1,
        maxLength: 100,

        normalize: {
            trim: true,
        },
    },

    description: {
        type: 'string',
        minLength: 1,
        maxLength: 1000,

        normalize: {
            trim: true,
        },
    },

    productType: {
        type: 'string',
        enum: ['T-shirt', 'hoodie', 'mug', 'wall art'],
    },
} as const satisfies RefinementConfig;
