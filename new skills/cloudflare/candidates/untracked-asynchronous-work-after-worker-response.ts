import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "untracked-asynchronous-work-after-worker-response",
  "name": "Untracked Asynchronous Work After a Worker Response",
  "summary": "A Worker starts a Promise that must finish but neither awaits, returns, nor registers it with the request's supported background-work lifetime.",
  "source": "ai",
  "category": "RLB",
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
  "problem": "A fetch handler starts a side effect such as telemetry, a cache update, a webhook, or a message send and immediately returns a response while dropping the Promise. The runtime is not required to keep the invocation active for detached work, and failures can become unobserved. The issue requires a completion guarantee or meaningful error visibility; a deliberately optional best-effort hint may not justify a finding.",
  "consequences": "Work can be interrupted after the response, leaving state or external systems inconsistent with what the response implied. Failures may be lost, so outages appear as missing events or incomplete side effects rather than actionable errors.",
  "detection": "Inspect async call sites on fetch, scheduled and other Worker handler paths. Follow each Promise to an await, a returned chain, a supported waitUntil registration or durable queue/workflow. Identify which actions must complete before success is reported. Exercise a failure and a rapid response to confirm whether side effects finish and errors are recorded. Do not assume any unawaited expression is broken if its lifetime is managed in another helper.",
  "remediation": "Await business-critical work before returning a success response, register short noncritical post-response work with ctx.waitUntil using its original receiver, or enqueue durable work when retries and recovery are required. Add error handling and test responses, completion and failure behavior in the Worker runtime.",
  "exceptions": "Intentional fire-and-forget tasks with explicitly accepted loss, internally awaited helper operations, and platform-managed background calls whose lifecycle is documented need not be treated as defects.",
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
