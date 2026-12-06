import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "queue-consumer-repeats-non-idempotent-side-effects",
  "name": "Queue Consumer Repeats Non-Idempotent Side Effects",
  "summary": "A Cloudflare Queue consumer performs externally visible writes or notifications without safeguards against redelivery of the same logical message.",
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
  "problem": "Cloudflare Queues offers at-least-once message delivery. A consumer may run the same message again after a crash, visibility timeout or retry, including after the first attempt committed an external side effect. A separate read-then-mark processed flag can itself race, so it is not sufficient when atomicity matters.",
  "consequences": "Repeated deliveries can send duplicate emails, charge twice, insert duplicate business records or emit repeated external events when destinations do not deduplicate operations.",
  "detection": "Identify each Queue consumer and enumerate non-idempotent writes, payments, notifications and job dispatches. Trace the identifier carried by a message and the destination's deduplication or uniqueness semantics. Replay an identical message and simulate a failure after a side effect but before acknowledgement; confirm whether the effect happens once or twice.",
  "remediation": "Pass a stable business operation ID as an idempotency key to the destination, or enforce a unique constraint/transactional record at the point of side effect. For multi-stage work, define which steps can be safely retried and how partial completion is recovered. Verify duplicate delivery, simultaneous retries and crash-after-commit cases.",
  "exceptions": "Pure reads, deterministic idempotent upserts and downstream APIs with proven native idempotency for the same stable key need no extra deduplication layer.",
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
    "skills/cloudflare/references/queues/gotchas.md",
    "skills/cloudflare/references/queues/patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
