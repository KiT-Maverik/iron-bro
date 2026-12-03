import type { RefinementConfig } from '../types/refinement.types.js';

/** The user may withhold individual technology facets in a report. */
export const reportDisclosureValue = 'withheld' as const;

export const reviewSessionConstraints = {
    isPremium: { type: 'boolean' },
    isReported: { type: 'boolean' },
    projectContext: { type: 'object' },
    /** Self-reported employer/project company; a withheld value is accepted. */
    company: { type: 'string', minLength: 1, maxLength: 200, normalize: { trim: true } },
    // Optional review-specific context; independent of the required report-completion facets.
    repositoryType: {
        type: 'string',
        enum: ['open-source', 'commercial', 'personal', 'educational', 'other', 'withheld'] as const,
    },
    repositoryMaturity: {
        type: 'string',
        enum: ['prototype', 'mvp', 'production', 'maintenance', 'other', 'withheld'] as const,
    },
    codeOrigin: { type: 'string', enum: ['human-written', 'ai-generated', 'mixed', 'unknown', 'withheld'] as const },
    repositoryRelationship: {
        type: 'string',
        enum: ['owner', 'contributor', 'external-reviewer', 'other', 'withheld'] as const,
    },
    modelIdentitySource: {
        type: 'string',
        enum: ['api-metadata', 'agent-environment', 'self-report'] as const,
    },
} as const satisfies RefinementConfig;
