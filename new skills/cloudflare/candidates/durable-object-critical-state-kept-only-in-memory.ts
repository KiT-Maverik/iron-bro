import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "durable-object-critical-state-kept-only-in-memory",
  "name": "Durable Object Critical State Kept Only in Memory",
  "summary": "A Durable Object treats its instance memory as the authoritative store for state that must survive eviction, restart or relocation.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "database"
  ],
  "architectureStyles": [
    "serverless",
    "event-driven"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Durable Object instance memory can disappear when an object is evicted or restarted. If an important counter, inventory balance, participant membership or task state exists only in fields without reconstructible durable storage, subsequent invocations may silently start from stale defaults. A memory cache over persisted data is not the problem.",
  "consequences": "Restarting an object can lose acknowledged updates, reset business invariants, disconnect recovery logic or cause divergent state after errors. This risk is amplified for long-lived sessions and stateful coordination.",
  "detection": "Inspect Durable Object fields, constructor initialization and write paths for values read by later invocations. Check which values are persisted in SQLite/KV storage and whether initialization restores them. Force or simulate instance restart and compare externally observable state before and after. Separate reconstructible caches from data required for correctness.",
  "remediation": "Persist authoritative state before acknowledging success, restore it in initialization or lazy loads, and make memory a rebuildable cache. Test storage write failure, object restart, concurrent access and recovery without assuming a particular object stays resident.",
  "exceptions": "Ephemeral telemetry, fully reproducible caches, per-invocation temporary data and state explicitly allowed to reset on restart are legitimate in-memory values.",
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
