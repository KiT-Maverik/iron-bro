import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "migration-history-marked-applied-without-reconciliation",
  "name": "Migration Recorded as Applied Without Matching Database Changes",
  "summary": "Migration recovery marks a migration as applied or rolled back even though its intended SQL effects and the database's actual state have not been reconciled.",
  "category": "CRS",
  "areas": [
    "database",
    "ci-cd"
  ],
  "problem": "Prisma migrate resolve changes the migration ledger; it is not a general-purpose executor or repair of failed SQL. Using --applied to silence an error can tell future deploys to skip statements that never ran, while incorrectly marking a failed step rolled back can cause destructive reapplication.",
  "consequences": "Missing columns, constraints or indexes can remain hidden until runtime and subsequent migrations may apply against an unexpected schema. Replayed operations can also fail or mutate data twice if the actual partial effects are not considered.",
  "detection": "Find migrate resolve invocations, CI logs, incident notes and _prisma_migrations entries. For each resolved migration, compare its SQL with the actual tables, indexes, constraints and recorded partial effects; confirm whether the mark was a justified baseline or recovery after manual reconciliation. A deliberate baseline of an already-existing schema is not inherently suspicious.",
  "remediation": "Stop automated retries, back up affected data, inspect the failed migration and resulting database state, and choose a version-appropriate recovery plan. Apply missing changes or explicitly compensate for partial effects before using resolve with the correct status. Re-run migration status, compare schema against expected definitions and run application checks.",
  "exceptions": "An initial migration may legitimately be marked applied when its full schema already exists and has been independently compared. A verified rollback with appropriate compensating changes is also valid; do not demand re-execution of intentionally baselined SQL.",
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
    "prisma-cli/references/migrate-resolve.md",
    "prisma-cli/references/migrate-deploy.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
