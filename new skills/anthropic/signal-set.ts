import { anthropicCandidates } from './candidates/index.js';

/** Proposed memberships in an existing canonical company set; not registration. */
export const anthropicCompanySetMembershipDraft = {
    setSlug: 'company-anthropic',
    type: 'ai-providers',
    relationship: 'official-company-source',
    stage: 'candidate-memberships-pending-canonical-deduplication',
    candidateSlugs: [...new Set([...anthropicCandidates.map((candidate) => candidate.slug), 'weak-skill-invocation-trigger'])],
} as const;
