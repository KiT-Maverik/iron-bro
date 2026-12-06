import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Draft proposal only: type and members are subject to integration editorial review. */
export const sentrySkillsCandidateSet = {
    slug: 'sentry-agent-skills',
    name: 'Sentry Engineering Skills',
    description: 'Independent candidate problems derived from pinned Sentry agent skills, without implying Sentry endorsement.',
    type: 'community' satisfies SignalSetType,
    sourceRepository: 'getsentry/skills',
    sourceCommit: 'a582c51ee29d0f35e6ac321340796f77d43da733',
    status: 'editorial-staging' as const,
    candidateSlugs,
} as const;
