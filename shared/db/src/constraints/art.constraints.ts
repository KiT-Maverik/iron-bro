import type { RefinementConfig } from '@db-types/safe';

export const artConstraints = {
    title: {
        type: 'string',
        minLength: 10,
        maxLength: 75,

        normalize: {
            trim: true,
        },
    },

    description: {
        type: 'string',
        minLength: 10,
        maxLength: 1000,

        normalize: {
            trim: true,
        },
    },

    style: {
        type: 'array',
        minItems: 1,
        maxItems: 5,
        noDuplicates: true,

        items: {
            type: 'string',
            minLength: 1,

            normalize: {
                trim: true,
            },
        },
    },

    tags: {
        type: 'array',
        minItems: 1,
        maxItems: 10,
        noDuplicates: true,

        items: {
            type: 'string',
            minLength: 1,

            normalize: {
                trim: true,
            },
        },
    },

    previewUrl: {
        type: 'string',
        format: 'url',
    },
} as const satisfies RefinementConfig;
