import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "schema-change-skips-project-migration-source",
  "name": "Database Schema Change Is Not Reproducible from Project Migrations",
  "summary": "Database changes made outside the project's authoritative schema or migration source cannot be reproduced reliably in another environment.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "database",
    "repository",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "supabase",
    "prisma"
  ],
  "agentEnvironments": [],
  "problem": "Schema changes are applied interactively to a local or remote Supabase database without a corresponding reviewed migration or updated declarative schema source. Another environment built from the repository therefore has a different table, policy or function definition.",
  "consequences": "CI, staging or production can silently diverge; upgrades fail or depend on undocumented manual SQL, and new developers cannot reproduce the state that application code expects.",
  "detection": "Identify whether the project uses declarative supabase/schemas/schema_paths or imperative supabase/migrations. Compare versioned definitions and migration history with the applied schema in a disposable database; trace any manual execute_sql/db query operations not represented in source control. For SQL projects using Prisma migrations, inspect db push and ad-hoc production DDL, comparing applied objects and the migration ledger to the versioned migration source.",
  "exceptions": "Ad hoc read-only diagnostics and intentionally disposable prototype databases are not schema drift. A controlled external migration system can be authoritative instead of Supabase migration files. Prisma db push for disposable prototypes and supported MongoDB workflows need not violate the intended production migration system.",
  "supportingPublications": [
    "supabase-agent-skill-core",
    "prisma-skill-prisma-cli"
  ],
  "reporter": null,
  "recommendations": "For declarative projects edit the source schema then generate and review a migration; for imperative projects create a single tested migration after experimentation, not a stream of exploratory history entries. Apply to a clean disposable environment and verify expected object definitions and policy behavior."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
