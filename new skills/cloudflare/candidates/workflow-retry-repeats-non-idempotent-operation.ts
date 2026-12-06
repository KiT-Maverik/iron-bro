import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "workflow-retry-repeats-non-idempotent-operation",
  "name": "Workflow Retry Repeats a Non-Idempotent Operation",
  "summary": "A Cloudflare Workflow step performs a non-idempotent external action that may be repeated when the step retries after an ambiguous failure.",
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
  "problem": "A durable workflow persists completed step results, but a step attempt can fail after an external API has committed a charge, write or notification. Retrying that step can repeat the action. This differs from Queue duplicate consumption because the risk is inside a durable step's effect/replay boundary, even if the workflow instance itself is created only once.",
  "consequences": "The workflow may double-apply an external effect while its internal execution history shows a failed first attempt. This can create duplicate payments, sends or records and make compensation difficult.",
  "detection": "Inspect Workflow step.do calls with external side effects, their retry settings and the destination API's idempotency semantics. Simulate an external success followed by timeout or an exception before the step returns, then replay that step. Verify whether the downstream effect remains unique across attempts and workflow restarts.",
  "remediation": "Use a stable workflow-operation idempotency key accepted atomically by the destination, or a transactionally recorded operation state. Split work at clear durable boundaries; use compensating actions only where a real rollback is possible. Test retries, resume and failures occurring immediately after commit.",
  "exceptions": "Steps containing only pure computation, reads or downstream operations already idempotent for the same logical ID do not require additional protection.",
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
    "skills/cloudflare/references/workflows/gotchas.md",
    "skills/cloudflare/references/workflows/patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
