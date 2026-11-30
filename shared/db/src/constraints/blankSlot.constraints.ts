import type { RefinementConfig } from '@db-types/safe';

export const blankSlotConstraints = {
    slotType: {
        type: 'string',
        enum: ['CHEST', 'BACK', 'LEFT_CHEST', 'RIGHT_CHEST', 'CENTER_FRONT', 'CENTER_BACK', 'FULL_FRONT', 'FULL_BACK', 'SLEEVE', 'CUSTOM'] as const,
    },
} as const satisfies RefinementConfig;
