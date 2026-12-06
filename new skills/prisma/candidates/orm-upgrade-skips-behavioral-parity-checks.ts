import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "orm-upgrade-skips-behavioral-parity-checks",
  "name": "ORM Major Upgrade Ships Without Query Behavior Parity Checks",
  "summary": "A major Prisma ORM upgrade is judged complete because it typechecks even though queries, runtime values or untyped templates have not been compared against pre-upgrade behavior.",
  "category": "CRS",
  "areas": [
    "backend",
    "database",
    "tests"
  ],
  "problem": "Major ORM migrations can change query result shape, timestamps, enum representation, collection names and transaction semantics. Generated TypeScript may compile while JavaScript templates or runtime-only paths continue assuming the old shapes; passing a brand-new self-authored smoke test does not establish the existing behavior was preserved.",
  "consequences": "Users may see missing values or incorrect sorting, dates and aggregates, and writes may differ from prior behavior. Production-only failures are more likely when untyped templates, timezone settings or representative data are absent from validation.",
  "detection": "Inspect the upgrade PR for before/after executions of existing build, typecheck and test commands, app startup and actual representative query results against the same controlled data. Trace removed client APIs, untyped templates, date/time conversions, enum values and any changed transaction semantics. Distinguish a documented intentionally breaking migration with accepted behavior changes from an unverified compatibility claim.",
  "remediation": "Record existing checks and observed results before changing the client; migrate query shapes and all callers; rerun exactly the same checks afterward, perform targeted integration parity tests on a copy of the database and report remaining blind spots. Rehearse and stage the rollout with a rollback plan rather than asserting equivalence on compilation alone.",
  "exceptions": "An intentionally incompatible upgrade with explicitly accepted behavior differences is not required to preserve those behaviors. Some repositories have no existing tests; report that gap candidly and verify the most critical runtime flows rather than inventing a passing test suite.",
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
    "prisma-skill-prisma-postgres-upgrade",
    "prisma-skill-prisma-mongodb-upgrade"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-postgres-upgrade/SKILL.md",
    "prisma-postgres-upgrade/references/client-api-mapping.md",
    "prisma-postgres-upgrade/references/verify-upgrade-checklist.md",
    "prisma-mongodb-upgrade/SKILL.md",
    "prisma-mongodb-upgrade/references/verify-cutover-checklist.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
