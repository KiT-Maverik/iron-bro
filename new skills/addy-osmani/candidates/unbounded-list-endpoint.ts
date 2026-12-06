import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unbounded-list-endpoint",
  "name": "List Endpoint Returns Unbounded Result Sets",
  "summary": "A request loads or sends arbitrarily growing collections without a server-side result bound, pagination or streaming budget.",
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
  "problem": "A query returns all matching records or joins entire related collections while pagination happens only in the UI. Work then grows with total stored data rather than current user need, including DB reads, serialization, network transfer and memory.",
  "consequences": "As the collection grows, requests can exhaust memory or connections, increase tail latency, and cause timeouts affecting unrelated users. High-cost queries can also be abused if caller-controlled.",
  "detection": "Inspect route arguments, ORM queries, response serializers and client slicing. Confirm whether LIMIT/cursor or streaming quotas exist at storage boundaries. Test representative large volumes and measure rows processed, response bytes and latency. Exclude fixed tiny enumerations.",
  "recommendations": "Apply bounded deterministic cursor/offset pagination or explicitly budgeted streaming. Push filters and limits into storage; bound relation expansion and ensure stable ordering while data changes. Test next-page correctness and remeasure resource use.",
  "exceptions": "Authorized exports may intentionally return full data when streamed with quotas and backpressure. Fixed small collections whose sizes cannot grow materially do not present this failure.",
  "supportingPublications": [
    "addy-osmani-agent-skill-api-and-interface-design",
    "addy-osmani-agent-skill-performance-optimization"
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
