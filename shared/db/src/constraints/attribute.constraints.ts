import type { RefinementConfig } from '@db-types/safe';

export const attributeConstraints = {
    dataType: {
        type: 'string',
        enum: ['TEXT', 'NUMBER', 'BOOLEAN', 'ENUM', 'MULTI_ENUM'] as const,
    },
} as const satisfies RefinementConfig;
