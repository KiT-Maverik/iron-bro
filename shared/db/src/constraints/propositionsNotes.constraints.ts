import type { RefinementConfig } from '@db-types/safe';

export const propositionNoteConstraints = {
    message: {
        type: 'string',
        minLength: 1,
        maxLength: 5000,

        normalize: {
            trim: true,
        },
    },
} as const satisfies RefinementConfig;
