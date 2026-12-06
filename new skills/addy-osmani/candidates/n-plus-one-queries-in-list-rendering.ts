import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "n-plus-one-queries-in-list-rendering",
  "name": "N+1 Data Fetches for Collection Items",
  "summary": "Fetching N items triggers separate dependent calls for many or all items instead of a bounded set-based fetch.",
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
  "problem": "A list loop, lazy ORM relation or GraphQL resolver queries owners, counts or permissions individually. Per-item round trips compound even when every query is indexed; this differs from simply returning too many rows.",
  "consequences": "Latency and DB connection pressure can rise with the number of items, potentially exhausting pools under concurrent traffic. Remote API rate limits may also be consumed disproportionately.",
  "detection": "Profile a real list path at 1, 10 and 100 items using query traces. Look for repeated SQL or HTTP calls that differ mainly by one record ID; record counts, timings and actual required relations. Check request-scoped caching and false positives from fixed small datasets.",
  "recommendations": "Use suitable joins, eager loads, batch IN queries or DataLoader-style per-request coalescing, preserving authorization and pagination. Verify relation correctness and compare query count and p95 latency across item counts.",
  "exceptions": "On small constrained collections, individual cached or indexed lookups can outperform expensive joins. Choose based on actual query plans and trace data rather than superficial source patterns.",
  "supportingPublications": [
    "addy-osmani-agent-skill-performance-optimization"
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
