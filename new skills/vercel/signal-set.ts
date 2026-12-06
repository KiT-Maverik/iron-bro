import { candidateSlugs } from './candidates/index.js';

/** Proposed memberships in the EXISTING canonical Vercel company set. No new set is registered. */
export const vercelAgentSkillsDraftSet = {
    editorialStatus: 'proposal-only' as const,
    existingCanonicalSetSlug: 'company-vercel',
    canonicalSetType: 'big-tech',
    sourceRelationship: 'official-company-source' as const,
    sourceRepository: 'vercel-labs/agent-skills',
    sourceCommit: '5a37a6329fbad3666c3207392a6a7c0110e92efb',
    candidateSlugs: [...new Set([...candidateSlugs, 'cli-exposes-credentials-in-arguments-logs-or-fixtures'])],
} as const;
