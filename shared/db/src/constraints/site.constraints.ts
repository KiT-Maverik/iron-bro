import type { RefinementConfig } from '@db-types/safe';

export const siteConstraints = {
    name: {
        type: 'string',
        minLength: 1,
        maxLength: 100,

        normalize: {
            trim: true,
        },
    },

    domain: {
        type: 'string',
        minLength: 1,
        maxLength: 253,
        regex: /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/,

        normalize: {
            trim: true,
            lowercase: true,
        },
    },

    status: {
        type: 'string',
        enum: ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'ARCHIVED'] as const,
    },
} as const satisfies RefinementConfig;

