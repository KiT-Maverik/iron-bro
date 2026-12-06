import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "transient-event-failure-is-acknowledged",
  "name": "Retryable Message Failure Is Acknowledged as Success",
  "summary": "A broker consumer acknowledges failed required work, including a mixed-success batch, without retry or durable recovery.",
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
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Broker acknowledgment indicates completed work. A handler that catches a retryable database or upstream failure then returns success can permanently remove an unfinished event. With batched Cloudflare Queue consumption, a blanket success or failure may also wrongly acknowledge failed items or repeat already completed items. Per-message disposition and permanent invalid data handling must reflect the real delivery contract.",
  "consequences": "Required events can disappear without retry or durable failure records, while unnecessary batch retries can repeat successful writes or notifications and obscure the primary failure.",
  "detection": "Inspect ack/nack/retry calls, exception handling, per-message and batch outcomes, deadlines, dead-letter policies and shutdown paths. Inject one retryable error in a mixed-success batch, plus an invalid message, and verify each is acknowledged, retried or quarantined according to policy without silently losing mandatory work.",
  "recommendations": "Acknowledge committed success, proven duplicate completion or explicitly discarded input; use retryable rejection and bounded backoff for unfinished work. Handle mixed-success batches per message when supported, preserve terminal failures through a dead-letter or recovery process and test retry exhaustion and broker-specific semantics.",
  "exceptions": "Intentionally discardable events may be acknowledged if loss is accepted by contract. Permanent poison messages may be quarantined and acknowledged after durable disposition. Some brokers use equivalent HTTP response semantics.",
  "supportingPublications": [
    "google-skills-google-cloud-solution-event-driven-decoupling",
    "cloudflare-skill-cloudflare"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md",
    "skills/cloud/google-cloud-solution-event-driven-decoupling/references/phase3-consumer-and-autoscaling.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
