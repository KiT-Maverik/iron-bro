import type { RefinementConfig } from '../types/refinement.types.js';

/** Canonical signal page and review batch sizes shared by DB, API, MCP and UI. */
export const reviewBatchSizes = [10, 20, 30, 40, 50] as const;
export type ReviewBatchSize = (typeof reviewBatchSizes)[number];
export const defaultReviewBatchSize = reviewBatchSizes[0];

/** The user may withhold individual technology facets in a report. */
export const reportDisclosureValue = 'withheld' as const;

export const reviewSessionConstraints = {
    isPremium: { type: 'boolean' },
    isReported: { type: 'boolean' },
    projectContext: { type: 'object' },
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
