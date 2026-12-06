import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
    slug: 'mongodb-upgrade-loses-index-parity',
    name: 'MongoDB Upgrade Contract Omits Existing Indexes or Constraints',
    summary: 'A MongoDB ORM upgrade omits existing unique or query-critical indexes from its new contract or migration plan without a reviewed equivalent, changing database integrity or query performance.',
    category: 'RLB',
    areas: ['database'],
    problem: 'Prisma v6 MongoDB workflows use db push to maintain indexes, while the Prisma 8 contract and migration flow declare and manage indexes differently. A mechanical translation can omit uniqueness or filter-relevant indexes even when the ORM code compiles and returns expected data on small fixtures.',
    consequences: 'Missing unique indexes permit duplicate values and missing lookup indexes can degrade query latency as collections grow. A mistaken migration may also attempt to drop or recreate indexes at a dangerous point in cutover.',
    detection: 'Enumerate actual collection indexes (including unique, compound and partial definitions) before the upgrade, inspect old Prisma schema directives and the proposed Prisma 8 contract/migration plan, then compare names, key order and options. Rehearse migration on a copy with realistic documents and re-query indexes after db verify; do not flag intentional, reviewed index changes.',
    remediation: 'Carry forward every required index/constraint in the new contract, review the generated migration and stage it against a copy, and run database verification and workload-specific query checks before switching writes. Document intentional index changes and monitor uniqueness/performance after rollout.',
    exceptions: 'A documented index redesign with equivalent integrity and acceptable query plans is legitimate. New empty collections may have no historical indexes to preserve; prove the actual discrepancy before reporting.',
    source: 'ai',
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ['prisma'],
    agentEnvironments: [],
    supportingPublications: ['prisma-skill-prisma-mongodb-upgrade'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'prisma/skills',
    commit: '8bc720f16102b3acce16e789c027f19b26492e87',
    sourcePaths: [
        'prisma-mongodb-upgrade/SKILL.md',
        'prisma-mongodb-upgrade/references/schema-contract-mapping.md',
        'prisma-mongodb-upgrade/references/migrations-mapping.md',
        'prisma-mongodb-upgrade/references/verify-cutover-checklist.md',
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
