import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
  "slug": "frequent-query-missing-matching-index",
  "name": "Frequent Query Missing an Index Compatible With Its Access Pattern",
  "category": "PRF",
  "areas": [
    "database",
    "backend"
  ],
  "summary": "A high-cost recurring relational query scans or sorts excessive data because no available index matches its predicates, operator semantics or useful column ordering.",
  "problem": "An index's usefulness is determined by the actual query plan. A PostgreSQL query with equality and range predicates may be poorly served by a composite B-tree whose leading columns do not match its workload; JSONB containment/path operators require compatible GIN/operator classes or matching expression indexes. Having an index with a similar column name is insufficient. For small tables or unselective conditions, a sequential scan may be the correct plan.",
  "consequences": "Frequent scans, unnecessary sorts or unsupported JSONB index operations can inflate query latency, CPU and I/O. Unneeded indexes added without evidence also increase write cost and storage.",
  "detection": "Identify a real frequently costly SQL or ORM-generated query and capture representative EXPLAIN (ANALYZE, BUFFERS) or equivalent plan evidence safely. Compare filter operators, cardinality, ordering, composite index prefix/range, relevant JSONB operator classes and expression indexes against the actual workload. Distinguish stale planner statistics, poor selectivity and small-table plans from absent compatible access paths.",
  "exceptions": "Full scans of small tables, low-frequency administrative queries, planner-preferred plans with good measured performance, or already-adequate composite/expression indexes are not independent problems. JSONB operators require case-specific index support; avoid blanket advice to add a GIN index.",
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
    "getsentry-skill-django-perf-review",
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Choose a targeted index suited to the observed predicates, equality/range ordering and operator class (for example appropriate B-tree, GIN, expression or partial indexing) if plan evidence warrants it. Consider migration/concurrent-build safety, storage and write overhead and verify the new plan under representative data."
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
