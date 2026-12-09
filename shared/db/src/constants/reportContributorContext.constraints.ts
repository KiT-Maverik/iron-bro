import type { RefinementConfig } from '../types/refinement.types.js';

/** Per-report optional context, never a persisted human profile. NULL = absent; withheld = explicit non-disclosure. */
export const reportContributorContextConstraints = {
    // Primary background, not a verified qualification or a vote weight.
    professionalBackground: {
        type: 'string',
        enum: [
            'non-technical',
            'vibe-coder',
            'it-non-engineering',
            'software-engineering',
            'quality-engineering',
            'platform-engineering',
            'security-engineering',
            'software-architecture',
            'data-engineering',
            'ai-ml-engineering',
            'academic-research',
            'other',
            'withheld',
        ] as const,
    },
    // Positive year bands are lower-inclusive and upper-exclusive. Zero means no experience.
    engineeringExperience: {
        type: 'string',
        enum: ['none', 'less-than-2', '2-to-5', '5-to-10', '10-to-20', '20-plus', 'withheld'] as const,
    },
    // Positive experience bands are lower-inclusive and upper-exclusive; 12 months equals one year.
    aiCodingExperience: {
        type: 'string',
        enum: [
            'none',
            'less-than-6-months',
            '6-to-12-months',
            '1-to-2-years',
            '2-to-5-years',
            '5-plus-years',
            'withheld',
        ] as const,
    },
    // Primary workflow: occasional use, human-led, agent-led, or almost fully delegated.
    aiCodingAdoption: {
        type: 'string',
        enum: ['none', 'occasional', 'assistant-first', 'agent-first', 'fully-delegated', 'withheld'] as const,
    },
} as const satisfies RefinementConfig;
