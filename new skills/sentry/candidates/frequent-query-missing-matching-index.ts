import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "frequent-query-missing-matching-index",
    "name": "Frequent Query Missing a Matching Index",
    "category": "PRF",
    "areas": [
        "database",
        "backend"
    ],
    "summary": "A frequent query filters or sorts a large table with no useful index for its actual predicates and ordering, producing costly scans or sorts.",
    "problem": "Index presence is a query-plan property, not a yes/no search for a column name. Multi-column indexes depend on leading columns, selectivity, sort order and database statistics. A simple primary-key lookup or a small table may not benefit from a new index.",
    "consequences": "As data grows, query CPU, disk reads and tail latency can rise; repeated slow scans can reduce throughput for unrelated requests sharing the database.",
    "detection": "Identify a frequently executed, materially slow relational query (including SQL emitted by an ORM); inspect its predicates, ORDER BY, joins, row counts, selectivity and current indexes. Use representative query-plan evidence such as EXPLAIN/EXPLAIN ANALYZE in a safe environment to establish the actual scan or sort bottleneck, taking database-specific planner behavior into account. A missing index on a named column alone is insufficient evidence.",
    "remediation": "Add a targeted single or composite index aligned with observed predicates and ordering, deploy using the database's safe online/concurrent approach when available, then compare plans and latency. Record additional write/storage overhead and test migrations on realistic data.",
    "exceptions": "Small tables, low-frequency administrative queries, selective preexisting indexes or planners legitimately choosing scans are not automatically defects. Avoid redundant indexes and speculative indexing without plan evidence.",
    "languages": [
        "sql"
    ],
    "frameworks": [],
    "runtimes": [],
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
