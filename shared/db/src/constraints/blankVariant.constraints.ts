import type { RefinementConfig } from '@db-types/safe';

export const blankVariantConstraints = {
    status: {
        type: 'string',
        enum: ['DRAFT', 'ACTIVE', 'ARCHIVED', 'DISCONTINUED'] as const,
    },
} as const satisfies RefinementConfig;
