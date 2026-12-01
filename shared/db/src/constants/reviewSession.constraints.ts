import type { RefinementConfig } from '../types/refinement.types.js';

/** The user may withhold individual technology facets in a report. */
export const reportDisclosureValue = 'withheld' as const;

export const reviewSessionConstraints = {
    isPremium: { type: 'boolean' },
    isReported: { type: 'boolean' },
    projectContext: { type: 'object' },
    /** Self-reported employer/project company; a withheld value is accepted. */
    company: { type: 'string', minLength: 1, maxLength: 200, normalize: { trim: true } },
    modelIdentitySource: {
        type: 'string',
        enum: ['api-metadata', 'agent-environment', 'self-report'] as const,
    },
} as const satisfies RefinementConfig;
