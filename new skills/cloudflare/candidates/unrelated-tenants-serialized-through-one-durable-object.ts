import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unrelated-tenants-serialized-through-one-durable-object",
  "name": "Unrelated Tenants Serialized Through One Durable Object",
  "summary": "Unrelated high-volume tenants or entities are deterministically routed to a single Durable Object that has become their shared contention point.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Durable Objects coordinate operations within an individual object. Using a constant name or a single global instance for independently mutable tenant, room or resource state serializes otherwise parallel work and can become a throughput bottleneck. Some global constraints genuinely require a single coordinator, so the sharding boundary must follow correctness requirements rather than an automatic one-object-per-request rule.",
  "consequences": "A busy tenant or hot key can increase latency or error rates for unrelated traffic. A single object may exhaust per-instance limits while unused instances remain available elsewhere.",
  "detection": "Trace namespace.getByName/idFromName or equivalent stub creation and identify the routing key. Compare the key to the real unit of coordination, collect per-object request rate/latency data and reproduce concurrent workloads. Check whether cross-entity invariants genuinely require central serialization before recommending sharding.",
  "remediation": "Route independent entities to stable, deterministic object names based on their coordination key, retain shared coordinators only for true global invariants, and plan safe data movement if changing IDs. Verify consistent routing for the same entity, independence across entities and correct state after migration.",
  "exceptions": "Global ordering, a deliberately small central coordinator and low-traffic workloads where measured contention is absent may justify a shared object.",
  "supportingPublications": [
    "cloudflare-skill-durable-objects"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/durable-objects/SKILL.md",
    "skills/durable-objects/references/rules.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
