import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "bulk-operation-performs-individual-database-writes",
    "name": "Bulk Operation Performs Individual Database Writes",
    "category": "PRF",
    "areas": [
        "backend",
        "database"
    ],
    "summary": "A batch operation issues one database INSERT, UPDATE or DELETE for each row despite having an equivalent safe bulk operation.",
    "problem": "Looping over ORM save/create/delete calls can cause a network round trip and transaction work per object. Bulk APIs are not always interchangeable: Django model hooks, signals, validation, database defaults and per-row side effects may require individual operations.",
    "consequences": "Large batches can take significantly longer, consume more connection capacity and make a maintenance job miss its processing window. Incorrectly replacing model saves with bulk updates can also skip essential business behavior.",
    "detection": "Follow loop bounds, input cardinality, ORM calls and generated SQL or query counts. Confirm no batched path already exists and establish realistic volume. Inspect overridden save/delete methods, signals and invariant checks before concluding bulk execution is semantically safe.",
    "remediation": "Use bulk_create, bulk_update or queryset update/delete in appropriately sized transactions when equivalent, or batch only the safe subset while preserving required hooks. Verify before/after database queries, data integrity, signals and failure/rollback semantics with representative batch tests.",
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
        "getsentry-skill-django-perf-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/django-perf-review/SKILL.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
