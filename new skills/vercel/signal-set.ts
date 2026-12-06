import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Source-scoped draft suggestion, not a registered database signal set. */
export const vercelAgentSkillsDraftSet = {
    slug: 'vercel-agent-skills',
    name: 'Vercel Agent Skills — Code Review',
    description: 'Candidate engineering problems independently interpreted from Vercel Labs agent skills; not endorsements or published findings.',
    type: 'community' satisfies SignalSetType,
    editorialStatus: 'candidate' as const,
    sourceRepository: 'vercel-labs/agent-skills',
    sourceCommit: '5a37a6329fbad3666c3207392a6a7c0110e92efb',
    candidateSlugs,
} as const;
