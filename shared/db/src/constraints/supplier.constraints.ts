import type { RefinementConfig } from '@db-types/safe';

export const supplierConstraints = {
    status: {
        type: 'string',
        enum: ['ONBOARDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED', 'ARCHIVED'] as const,
    },
} as const satisfies RefinementConfig;
