import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "request-data-stored-in-reused-worker-module-state",
  "name": "Request Data Stored in Reused Worker Module State",
  "summary": "Mutable module-level variables are used to hold per-request identity, credentials, resources or other request-scoped data in a Worker isolate.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend"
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
  "problem": "Cloudflare Worker isolates can serve multiple invocations, including overlapping requests. Assigning a request-specific user, token, response, database handle or I/O object to a shared module variable confuses request ownership and can expose one invocation's values to another. Safe immutable configuration and intentionally shared caches are a different pattern.",
  "consequences": "Concurrent requests can observe or overwrite one another's identity or data, potentially causing cross-tenant information disclosure, incorrect authorization or runtime errors when I/O objects belong to an earlier invocation.",
  "detection": "Inspect top-level mutable declarations and singleton objects in Worker entrypoints and imports. Follow assignments made within handlers and reads in downstream asynchronous functions. Reproduce with two interleaved requests carrying different identities and compare outputs. Identify whether shared values are immutable, globally safe cache entries or request-private state before reporting.",
  "remediation": "Keep request-specific values in local variables and pass them explicitly through function parameters or request-scoped context. Move shared authoritative state to an appropriate durable or coordinated service, not a module singleton. Verify isolation with parallel requests and simulated isolate reuse.",
  "exceptions": "Immutable module constants, stateless service clients explicitly safe for isolate reuse and deliberately shared caches without private request data are not findings.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/runtime-patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
