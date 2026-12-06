import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "compute-background-job-relies-on-idle-process",
  "name": "Prisma Compute Background Job Relies on a Sleeping Process Staying Active",
  "summary": "A Prisma Compute service uses timers or untracked promises for essential deferred work even though idle instances can suspend or restart without completing it.",
  "category": "RLB",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "problem": "Prisma Compute may scale idle instances to zero. setInterval, setTimeout and floating promises are not durable schedulers; keep-awake primitives have bounded best-effort lifetimes and do not survive redeployment or guarantee retries.",
  "consequences": "Scheduled jobs may never run, delayed side effects may be interrupted, and a service that already returned success may lose the work it promised. Problems depend on whether the task is essential and persisted elsewhere.",
  "detection": "Search service handlers and startup modules for timers, detached async calls, waitUntil and KeepAwakeGuard. Trace which tasks are business-critical, how progress and retry state are stored, and what occurs after idle sleep or redeploy. Simulate interruption in a stage and verify eventual completion or recovery; do not flag fire-and-forget telemetry with acceptable loss.",
  "remediation": "Persist durable jobs or use an external scheduler/queue or supported Composer cron trigger; design idempotent steps and retry/recovery semantics. Use waitUntil only for bounded best-effort continuation, and acknowledge work as committed only when the required durability state exists. Test interruption/restart and duplicate delivery.",
  "exceptions": "Short best-effort tasks may be safely dropped, and request-bound work can finish while an instance is active. This signal concerns essential processing that lacks a durable completion path.",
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
