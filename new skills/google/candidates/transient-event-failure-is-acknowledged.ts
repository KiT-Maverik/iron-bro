import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "transient-event-failure-is-acknowledged",
  "name": "Transient Event Failure Is Acknowledged",
  "summary": "A message handler acknowledges a broker delivery after a retryable processing failure without durable compensation or replay.",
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
  "problem": "An acknowledgement tells the broker that processing is complete. If the handler catches database timeouts, temporary upstream outages or worker shutdown failures and returns success, the broker cannot distinguish incomplete work from a completed message.",
  "consequences": "Events may disappear from the retry pipeline while business state remains stale, creating silent data loss rather than an observable error backlog.",
  "detection": "Review handler exception classification, ack/nack paths, dead-letter policies, processing deadlines and shutdown sequence. Inject a transient database or HTTP failure and verify that the message is retried and eventually processed; distinguish permanent poison messages to avoid endless retries.",
  "remediation": "Acknowledge only committed success or verified duplicates. For transient errors use retryable rejection or deadline extension with bounded backoff; route repeated permanent failures to a dead-letter/quarantine path with alerting. Ensure graceful shutdown stops intake, drains in-flight work and verifies acknowledgment behavior.",
  "exceptions": "If a message is intentionally discardable and the loss is an explicit documented contract, acknowledging is legitimate. Some push services use HTTP responses rather than explicit ack/nack; apply the broker's equivalent retry semantics.",
  "supportingPublications": [
    "google-skills-google-cloud-solution-event-driven-decoupling"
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
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
