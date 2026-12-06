import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "consumer-replays-non-idempotent-side-effects",
  "name": "Consumer Replays Non-Idempotent Side Effects",
  "summary": "An at-least-once message consumer executes irreversible or externally visible effects more than once when the same event is delivered again.",
  "source": "ai",
  "category": "CRS",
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
  "problem": "Broker redelivery, acknowledgment races and worker restarts can re-run the same handler. Without an idempotency key or durable deduplication at the side-effect boundary, identical logical events create additional mutations or outgoing calls.",
  "consequences": "Retries can cause duplicate payments, inventory adjustments, notifications or downstream events; ordered message handling does not eliminate duplicate delivery.",
  "detection": "Inspect subscription delivery guarantees, handler transaction boundaries, event IDs, deduplication state and side-effect calls. Re-deliver a previously completed message and restart the consumer after the effect but before acknowledgment. Check that the second delivery is recognized and acknowledged without reapplying the effect.",
  "remediation": "Use a stable logical event identifier and record completion/deduplication atomically with local mutations. Pass an idempotency key to external APIs that support one, or apply reconciliation when atomicity across systems is impossible. Test duplicate delivery, concurrent consumers and crash recovery before acknowledging success.",
  "exceptions": "Operations that are mathematically idempotent or fully protected by a downstream transactional idempotency contract do not require an additional local dedupe table. Exactly-once delivery guarantees must be verified end to end, not inferred from broker marketing.",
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
