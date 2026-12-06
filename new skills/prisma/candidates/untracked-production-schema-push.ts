import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "untracked-production-schema-push",
  "name": "Production Schema Changes Bypass Migration History",
  "summary": "A live SQL database is modified with schema push or ad-hoc DDL while the deployment relies on tracked migrations, leaving application schemas and migration history out of sync.",
  "category": "RLB",
  "areas": [
    "database",
    "ci-cd"
  ],
  "problem": "Prisma db push synchronizes schema without writing or applying versioned migration files. In a SQL application whose release process expects migrations, direct production pushes can introduce changes that cannot be reproduced from the repository or explained by the migration ledger.",
  "consequences": "A subsequent deploy can plan conflicting DDL or fail against already changed objects. Other environments can diverge, and a destructive modification may lack a rehearsed data-preserving transition. The failure depends on whether migration history is the team's intended source of truth.",
  "detection": "Inspect deployment scripts, CI jobs, operational runbooks, Prisma configuration, committed migration directories and recent deployment logs. Determine whether production or shared SQL databases receive db push or manual DDL, and compare the resulting schema and migration ledger against reviewed migration files. Do not flag local prototypes, test databases, or MongoDB solely for using db push.",
  "remediation": "For a migration-managed SQL database, create and review migration SQL in a non-production environment; rehearse data-impacting changes on staging/backups, commit the migration, and apply it using the version-appropriate production migration command. Reconcile any existing drift deliberately before deploying; verify migration status and schema parity on every environment. Never run destructive repair commands without authorization.",
  "exceptions": "Schema push is an expected workflow for disposable development databases and supported MongoDB workflows. A team may intentionally manage production DDL with a different, auditable migration system; verify that equivalent history and safeguards exist before reporting.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-cli"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-cli/SKILL.md",
    "prisma-cli/references/db-push.md",
    "prisma-cli/references/migrate-deploy.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
