import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
    slug: 'preview-environment-reuses-production-database',
    name: 'Preview Environment Reuses Production Database',
    summary: 'A preview or development deployment uses the same writable Prisma Postgres database as production even though that deployment is supposed to be isolated from production data.',
    source: 'ai',
    category: 'SEC',
    areas: ['ci-cd', 'infrastructure', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ['prisma', 'vercel'],
    agentEnvironments: [],
    problem: 'A Vercel Marketplace database connection can expose a single Prisma Postgres resource to production, preview and development environments by default. Separately deployed code can therefore share the same database credentials or schema. When preview branches contain less-reviewed code or tests that mutate data, deployment isolation does not provide data isolation.',
    consequences: 'An untrusted or accidentally exposed preview can read production records with its database privileges, while automated seeds, schema pushes and test writes can alter real customer data. The impact depends on credential scope, application access control, and whether the preview actually uses the shared resource.',
    detection: "Inspect the Vercel Marketplace resource connection and environment-variable scopes for production, preview and development; compare the destination database/resource identities without logging credentials or full connection strings. Inspect preview CI jobs, seed/migration scripts and connection privileges, and confirm a preview's destination using a read-only identity check. Do not infer isolation merely from different deployment URLs or branch names.",
    remediation: 'When previews require independent data, connect separate database resources to each environment, scope credentials explicitly (for example, per-environment Marketplace attachment), and ensure migration/test jobs use the matching resource. Rotate any credentials exposed to less-trusted previews when warranted. Verify redacted connection identity and permissions separately for preview and production, and confirm preview writes cannot touch production records.',
    exceptions: 'Deliberate read-only access to a shared dataset with appropriately limited credentials, authorization, privacy controls and documented approval may be acceptable. Separate physical databases are not mandatory if an alternative isolation boundary is demonstrably adequate; do not report shared connectivity without an actual trust or data-integrity boundary.',
    supportingPublications: ['prisma-skill-prisma-postgres-setup'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'prisma/skills',
    commit: '8bc720f16102b3acce16e789c027f19b26492e87',
    sourcePaths: ['prisma-postgres-setup/SKILL.md', 'prisma-postgres-setup/references/vercel-marketplace.md'],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
