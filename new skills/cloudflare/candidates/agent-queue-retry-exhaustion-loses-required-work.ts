import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-queue-retry-exhaustion-loses-required-work",
  "name": "Agent Queue Retry Exhaustion Loses Required Work",
  "summary": "An Agents SDK internal queue discards work after exhausting retries while the application treats it as durably recoverable.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "agent-workflows"
  ],
  "architectureStyles": [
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
  "problem": "An Agent's built-in queue can remove items after its retry budget is exhausted, without an integrated dead-letter queue. Applications that rely on the queue for mandatory business actions but have no persisted failure record or operator recovery path may permanently lose those actions. Delayed retries also block later items in the sequential queue.",
  "consequences": "Required messages, purchases, notifications or downstream jobs can remain incomplete with no audit trail, and a repeatedly failing task may stall later queued work while retry attempts continue.",
  "detection": "Find enqueue calls, retry policies and handlers in Agent classes. Determine which actions are business-critical and how terminal failure is recorded. Inject permanent and transient failures, exhaust the configured retry budget and inspect the fate of the item and following items. Check whether another durable workflow already owns recovery.",
  "remediation": "Persist failed work and its stable operation ID to an auditable recovery store, or use a platform queue/workflow with appropriate retry and dead-letter policies for mandatory operations. Choose bounded retries with backoff and observable terminal errors; test eventual failure, recovery and queue progress.",
  "exceptions": "Disposable or explicitly best-effort agent tasks and work already protected by separate durable reconciliation processes may accept terminal removal.",
  "supportingPublications": [
    "cloudflare-skill-agents-sdk"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/agents-sdk/SKILL.md",
    "skills/agents-sdk/references/queue-retries.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
