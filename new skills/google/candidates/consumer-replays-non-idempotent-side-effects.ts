import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "consumer-replays-non-idempotent-side-effects",
  "name": "Retried Consumer or Workflow Repeats Non-Idempotent Side Effects",
  "summary": "Message redelivery or durable workflow step retry executes a previously committed external effect again after an ambiguous attempt.",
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
  "problem": "At-least-once consumers and retried durable workflow steps can both repeat execution when a timeout, crash or acknowledgement failure occurs after an external API has committed a side effect. An internal persisted step result or ordered delivery is not enough to make the destination action exactly once; the effect needs a stable intent identity and a verifiable deduplication or reconciliation boundary.",
  "consequences": "A retry can charge twice, send duplicate notifications, change inventory twice or emit repeated events, even when the application sees only one logical operation and the first attempt appears failed.",
  "detection": "Inspect message IDs, workflow step.do retries, configured retry budgets, destination operations, deduplication storage and acknowledgement boundaries. Replay a Queue message or fail a Workflow step just after downstream commit, before local success is persisted, and verify externally observable effects occur only once; include concurrent retries.",
  "recommendations": "Consider stable logical operation identifiers passed to downstream idempotent APIs, atomic deduplication with local side effects, and durable reconciliation for uncertain external commits. Use explicit retry boundaries and targeted duplicate-delivery and crash-after-effect tests; do not assume workflow history eliminates repeated effects.",
  "exceptions": "Pure reads, naturally idempotent updates or downstream operations with verified stable-key idempotency need not duplicate protection locally. Intentional repeat actions require distinct operation identities.",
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
