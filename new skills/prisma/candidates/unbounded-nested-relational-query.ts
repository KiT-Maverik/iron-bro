import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unbounded-nested-relational-query",
  "name": "Unbounded Nested Relation Loading on a Collection Path",
  "summary": "An API collection endpoint loads large, unrestricted related record graphs for every parent row when only a bounded projection is required.",
  "category": "PRF",
  "areas": [
    "backend",
    "api",
    "database"
  ],
  "problem": "Prisma include can recursively fetch relations, and nested includes without where, take, select or a parent limit can return more data than the endpoint consumes. A list request with many parents can amplify the total result size even when each individual relationship looks harmless.",
  "consequences": "Large intermediate result sets raise database read and serialization cost, memory use and response latency. Fetching entire related objects may also expose sensitive fields if a response mapper forwards them unintentionally; impact depends on actual cardinality and returned shape.",
  "detection": "Inspect high-traffic findMany/collection queries, nested include/select trees, parent take/cursor limits and response mappers. Use representative data cardinalities and query logs to measure rows, bytes, timing and consumed fields. Do not flag a small bounded collection or intentionally complete administrative export solely for using include.",
  "remediation": "Apply bounded parent pagination and nested relation limits or filters; project only fields the caller needs and use relation counts or a separate paginated endpoint when appropriate. Verify response semantics, authorization and total queries, and compare latency/size before and after on representative datasets.",
  "exceptions": "Small fixed-size relations, explicit full exports, or bounded batch-processing jobs can intentionally load complete graphs. Select alone is not a universal improvement if it introduces excessive extra queries; measure actual access patterns.",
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
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-client-api/SKILL.md",
    "prisma-client-api/references/query-options.md",
    "prisma-client-api/references/relations.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
