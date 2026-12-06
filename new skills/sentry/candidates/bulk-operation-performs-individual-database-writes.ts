import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
  "slug": "bulk-operation-performs-individual-database-writes",
  "name": "Bulk Write Operation Issues Independent Per-Row Database Calls",
  "category": "PRF",
  "areas": [
    "backend",
    "database"
  ],
  "summary": "A bulk import, update or deletion performs independent database round trips or transactions per row, even though an equivalent safe bounded-batch operation exists.",
  "problem": "A routine large import, update or deletion can call INSERT, ORM save, update or delete individually per row, repeating network and transaction overhead. In PostgreSQL this may include one commit per inserted record. Batched writes are not always equivalent: per-record authorization, ORM lifecycle hooks, uniqueness semantics and failure isolation may require individual operations. The defect depends on actual workload and verified batch safety.",
  "consequences": "Large batches can take significantly longer, consume more connection capacity and make a maintenance job miss its processing window. Incorrectly replacing model saves with bulk updates can also skip essential business behavior.",
  "detection": "Trace the bulk workflow's row count, per-row SQL/transaction boundaries, network round trips and generated ORM queries; compare realistic batch performance. Investigate hooks, per-record side effects and error/rollback requirements before proposing bulk changes. Confirm batching would preserve observable behavior under partial failure.",
  "exceptions": "Tiny fixed batches, model lifecycle hooks that must run per row, different authorization per item or low-volume infrequent tasks can justify individual writes.",
  "languages": [
    "python"
  ],
  "frameworks": [
    "django"
  ],
  "runtimes": [
    "python"
  ],
  "source": "ai",
  "architectureStyles": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "getsentry-skill-django-perf-review",
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "When semantics permit, bounded multirow INSERT, COPY or ORM bulk APIs can reduce repeated SQL calls and transaction overhead. Preserve required hooks and per-item authorization or split safe/unsafe operations; test realistic throughput, partial failures, transactions and output equivalence."
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/django-perf-review/SKILL.md"
    ],
    "status": "integration-reviewed"
} as const;

export default candidate;
