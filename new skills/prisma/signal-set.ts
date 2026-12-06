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
    canonicalSlugs: [...new Set([...candidateSlugs, 'external-io-performed-while-holding-db-lock', 'database-connections-scale-with-each-request', 'schema-change-skips-project-migration-source', 'preview-worker-writes-to-production-binding', 'unbounded-list-endpoint'])],
} as const;

/** Existing canonical company set. These memberships have reviewed handoff JSON. */
export const prismaCompanyMembership = {
    setSlug: 'company-prisma',
    sourceRepository: 'prisma/skills',
    sourceCommit: '8bc720f16102b3acce16e789c027f19b26492e87',
    canonicalSlugs: prismaSkillsDraftSet.canonicalSlugs,
    editorialStatus: 'integration-reviewed',
} as const;
