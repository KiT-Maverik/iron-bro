import type { RefinementConfig } from '@db-types/safe';

export const propositionConstraints = {
    status: {
        type: 'string',
        enum: ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
    },
} as const satisfies RefinementConfig;
