import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "n-plus-one-queries-in-list-rendering",
  "name": "N+1 Dependent Reads for Collection Items",
  "summary": "Loading a collection triggers a separate related SQL/API read for each item rather than a bounded or appropriately batched data-access pattern.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "backend",
    "database"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Lazy ORM relations, Django SerializerMethodField, GraphQL resolvers or nested UI requests can query owners, counts or permissions once per row in a collection. Each extra round trip can compound even when the individual query is indexed. Bulk write loops are a separate failure mechanism; this signal concerns reads and relationship loading.",
  "consequences": "Latency and DB connection pressure can rise with the number of items, potentially exhausting pools under concurrent traffic. Remote API rate limits may also be consumed disproportionately.",
  "detection": "Trace the list load through ORM lazy relations, PostgREST or API calls, GraphQL resolvers and query serialization. Compare actual SQL/API round trips for 1, 10 and 100 items, watching repeated dependent reads differing by parent ID. Check prefetch/select_related, request-scoped data loading or equivalent batch paths, and realistic result sizes; do not report a deliberately small fixed collection.",
  "recommendations": "Where the dependent reads are proven expensive, batching, eager loading/select_related/prefetch_related, joins or an appropriate scoped loader can bound the number of round trips. Confirm query-plan, memory and response correctness with representative collections rather than optimizing solely by source pattern.",
  "exceptions": "On small constrained collections, individual cached or indexed lookups can outperform expensive joins. Choose based on actual query plans and trace data rather than superficial source patterns.",
  "supportingPublications": [
    "addy-osmani-agent-skill-performance-optimization",
    "getsentry-skill-django-perf-review",
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/performance-optimization/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
