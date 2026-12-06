import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Editorial proposal only; not an importer registration or database migration. */
export const prismaSkillsDraftSet = {
    slug: 'prisma-agent-skills',
    name: 'Prisma — Agent Engineering Skills',
    description: 'Candidate engineering review signals independently extracted from Prisma agent skills; awaiting editorial and deduplication review, not an endorsement by Prisma.',
    type: 'community' satisfies SignalSetType,
    uiGroup: 'community',
    editorialStatus: 'candidate' as const,
    sourceRepository: 'prisma/skills',
    sourceCommit: '8bc720f16102b3acce16e789c027f19b26492e87',
    candidateSlugs,
} as const;
