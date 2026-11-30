import type { RefinementConfig } from '@db-types/safe';

export const supplierMemberConstraints = {
    role: {
        type: 'string',
        enum: ['ADMIN', 'MANAGER', 'MEMBER', 'VIEWER'] as const,
    },
    status: {
        type: 'string',
        enum: ['ACTIVE', 'INACTIVE', 'INVITED', 'SUSPENDED'] as const,
    },
} as const satisfies RefinementConfig;
