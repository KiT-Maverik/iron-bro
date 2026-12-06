import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "queue-consumer-acknowledges-failed-message",
  "name": "Queue Consumer Acknowledges Failed Messages",
  "summary": "A Queue consumer catches processing errors and returns successfully without retrying or durably recording a failed message that still requires processing.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "data-pipelines"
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
  "problem": "A handler that logs an exception and continues can inadvertently acknowledge messages despite failed required side effects. Conversely, failing an entire batch can retry already successful messages unnecessarily. Per-message acknowledgement and retry decisions must reflect what actually completed, and permanently invalid payloads need an explicit disposition.",
  "consequences": "Messages may disappear before the business action completes, or previously successful work can be repeated during batch retries. Without a recovery record or dead-letter handling, operators may not know that a task was dropped.",
  "detection": "Inspect queue() handlers, try/catch blocks, ack(), retry() and batch-level failure paths. For each message, map success, retryable dependency error and permanently invalid input to its disposition. Inject a single failure in a mixed-success batch and observe acknowledgement, retries and dead-letter behavior.",
  "remediation": "Acknowledge only completed messages; explicitly retry transient failures with bounded policy, and persist an error/recovery record or send invalid messages to an approved dead-letter workflow before acknowledging. Keep successful items from being retried unnecessarily and test mixed-success batches and retry exhaustion.",
  "exceptions": "Explicitly discarded events, telemetry with accepted loss and invalid payloads whose rejection is a documented terminal outcome can be acknowledged intentionally.",
  "supportingPublications": [
    "cloudflare-skill-cloudflare"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/cloudflare/SKILL.md",
    "skills/cloudflare/references/queues/gotchas.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
