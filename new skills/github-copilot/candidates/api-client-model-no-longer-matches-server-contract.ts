import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "api-client-model-no-longer-matches-server-contract",
  "name": "API Client Model No Longer Matches Server Contract",
  "summary": "A server route or schema changes while a real client still assumes the previous request or response shape.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "api",
    "frontend",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "csharp",
    "typescript"
  ],
  "frameworks": [
    "aspnet"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "New required fields, route parameters or serialization names can break handwritten or generated clients even when server tests pass. Look for an actual consumer and account for framework-specific name transforms.",
  "consequences": "Calls may fail or deserialize incorrectly at runtime, sometimes only after staggered deployment.",
  "detection": "Compare the authoritative server endpoint and matching client calls/DTOs, checking naming policies and required/optional fields. Confirm the pairing through call sites, not class names alone, and reproduce with a contract test. Do not flag deliberately versioned, backward-compatible adapters.",
  "remediation": "Update or regenerate the client, or preserve a compatible server endpoint; add consumer-driven contract checks for the changed path and verify transitional deployment order.",
  "exceptions": "If no consumer exists or an intentional version migration is documented, state that uncertainty rather than claiming a confirmed active break.",
  "supportingPublications": [
    "awesome-copilot-api"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/api-breaking-change-detector/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
