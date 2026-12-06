import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unbounded-list-endpoint",
  "name": "List or ORM Request Materializes Unbounded Result Sets",
  "summary": "An endpoint or request path loads, serializes or transmits arbitrarily growing collections without an effective limit, cursor, streaming boundary or resource budget.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "api",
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
  "problem": "A database queryset can remain lazy until evaluated, but list(queryset), unrestricted ORM iteration, joins that load all related records or an unlimited list API can materialize the whole growing dataset in a request worker. Paging only at the UI or slicing after all rows are read does not bound backend memory, query work or serialization. A Prisma findMany list can load an oversized nested include graph even with a bounded parent page when child relations lack limits and projections.",
  "consequences": "As data grows, peak worker memory, serialization volume and query duration may cause timeouts, memory exhaustion and connection contention for other requests. A caller who can change result scope may amplify the work.",
  "detection": "Trace queryset construction through actual evaluation sites, serializers and response generation, including list(), iterators, pagination and joined/related collections. Verify storage-level bounds or streaming budgets, query counts, realistic cardinality and memory use. Distinguish bounded/immutable lookup tables and controlled streaming exports. For Prisma, inspect nested include/select trees, parent and child take or cursor bounds, filters, the result mapper, and representative parent-child cardinality.",
  "recommendations": "Consider server-side cursor or limit-based pagination for interactive lists, bounded batch iteration or backpressured streaming for exports, and narrowed field projections when suitable. Preserve stable ordering and client compatibility, and verify peak memory and response size under representative volumes. Consider nested limits, scoped projections, relation counts or separately paginated related endpoints while measuring total query count.",
  "exceptions": "Small genuinely fixed collections and authorized full-data exports using controlled streaming and quotas can intentionally return complete results.",
  "supportingPublications": [
    "addy-osmani-agent-skill-api-and-interface-design",
    "addy-osmani-agent-skill-performance-optimization",
    "getsentry-skill-django-perf-review",
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/api-and-interface-design/SKILL.md",
    "skills/performance-optimization/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
