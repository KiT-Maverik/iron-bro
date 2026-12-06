import { anthropicCandidates } from './candidates/index.js';

/** Draft suggestion only. No live signal-set registration or DB migration. */
export const anthropicSignalSetDraft = {
    slug: 'anthropic-agent-skills-engineering',
    name: 'Anthropic Agent Skills Engineering',
    type: 'ai-providers',
    stage: 'draft-awaiting-integration-review',
    candidateSlugs: anthropicCandidates.map((candidate) => candidate.slug),
} as const;
