import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "postgres-upgrade-without-migration-baseline",
  "name": "Prisma 8 PostgreSQL Upgrade Omits the Migration Baseline",
  "summary": "An existing PostgreSQL application switches from Prisma ORM 6 or 7 to Prisma 8 without reconciling the existing schema and registering its baseline in the new migration format.",
  "category": "RLB",
  "areas": [
    "database",
    "ci-cd"
  ],
  "problem": "At the pinned Prisma 8 upgrade workflow, deploy-managed databases derive tables from migrations/app rather than the legacy prisma/migrations directory. If the existing database is not signed/baselined against its actual schema, a fresh preview can start without tables or an upgrade can plan unwanted changes.",
  "consequences": "Fresh deployments can fail at startup, schema verification can reject a live database, or a migration can target unexpected objects. Existing production data is particularly at risk if the team treats the new migration history as equivalent to the old files without checking.",
  "detection": "Inspect the old schema.prisma, prisma.config.ts, both migration directories, generated contract output and database signatures. Confirm the migration baseline covers every existing object and that a clean scratch deployment and an existing signed database both verify. Distinguish an already correctly baselined installation from one that merely has old migration files.",
  "remediation": "Adopt the original schema through the supported compatibility contract, emit it, verify/sign the existing database, plan and commit the new baseline, and migrate only after reviewing the generated plan. Test a fresh database build and run db verify on each existing environment before retiring obsolete scripts.",
  "exceptions": "A greenfield Prisma 8 database or an existing database already fully covered by a validated new-format baseline does not need re-baselining. Follow the installed Prisma 8 CLI/contract rather than applying this historical migration procedure to unrelated versions.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-postgres-upgrade"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-postgres-upgrade/SKILL.md",
    "prisma-postgres-upgrade/references/adopt-schema-and-migrations.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
