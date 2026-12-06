import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "durable-object-alarm-overwritten-by-independent-job",
  "name": "Durable Object Alarm Overwritten by Independent Job",
  "summary": "Multiple independent scheduled tasks in one Durable Object each call setAlarm as if they have separate alarm slots.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend"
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
  "problem": "A Durable Object has one active alarm timestamp, and scheduling another replaces it. Two code paths that each set their own reminder or timeout without a unified task schedule can silently overwrite the prior trigger. This is not a defect when a single next-wakeup scheduler manages multiple persisted jobs.",
  "consequences": "Previously scheduled work can execute late or never receive the expected wakeup, causing missed expirations, delayed notifications or inconsistent lifecycle transitions.",
  "detection": "Find all setAlarm/deleteAlarm call sites in each Durable Object class and trace which logical tasks they serve. Reproduce two distinct scheduled events in the same instance, inspect the stored alarm after both operations and test that each due task runs. Determine whether a persisted scheduler intentionally coalesces them.",
  "remediation": "Persist due tasks in a per-object schedule, set the single alarm to the earliest due task, and have the alarm handler process due items and schedule the next wakeup. Alternatively use separate Durable Objects or a suitable durable workflow for independent scheduling. Test multiple job orderings, reschedules and restarts.",
  "exceptions": "A single replacement timer, intentionally latest-wins debounce or scheduler that deliberately maintains one earliest alarm is valid.",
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
