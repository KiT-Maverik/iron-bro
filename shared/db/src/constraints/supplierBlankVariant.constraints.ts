import type { RefinementConfig } from '@db-types/safe';

export const supplierBlankVariantConstraints = {
    availabilityStatus: {
        type: 'string',
        enum: ['UNKNOWN', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'DISCONTINUED', 'ON_REQUEST'] as const,
    },
} as const satisfies RefinementConfig;
