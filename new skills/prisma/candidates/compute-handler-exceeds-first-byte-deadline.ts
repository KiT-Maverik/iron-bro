import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "compute-handler-exceeds-first-byte-deadline",
  "name": "Prisma Compute Handler Blocks Past Its First-Byte Deadline",
  "summary": "A Prisma Compute HTTP handler performs slow synchronous-in-request work before returning any response, exceeding the platform's first-byte deadline.",
  "category": "RLB",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "problem": "At the pinned source version, Prisma Compute ingress cancels requests that have not started responding within 60 seconds. Long data processing or external calls awaited before responding can hit that bound even when the app code itself has no timeout.",
  "consequences": "Clients can receive HTTP 504 and retry work whose progress is uncertain; a background task may stop once the instance sleeps or the request is cancelled. This can cause duplicate side effects or missing completion.",
  "detection": "Inspect handlers, awaited external operations and request timeout configuration; measure time to first byte for slow-path requests under realistic conditions. Confirm the deployed target is Prisma Compute and reproduce the ingress timeout on a preview stage, not merely via a local request duration. Exempt bounded requests that reliably complete before the platform deadline.",
  "remediation": "Return a timely acknowledgement when business semantics permit, persist long-running jobs before acknowledgement, and process them with an appropriate durable worker/trigger or supported short continuation. Add idempotency/retry handling and test both response latency and eventual processing under cancellation and restart.",
  "exceptions": "Streaming or long-running responses may be appropriate if they reliably start within the ingress deadline and the platform supports the chosen buffering behavior. Do not treat every handler taking over 60 seconds in total as a first-byte violation.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [
    "bun"
  ],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-compute"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-compute/SKILL.md",
    "prisma-compute/references/runtime-requirements.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
