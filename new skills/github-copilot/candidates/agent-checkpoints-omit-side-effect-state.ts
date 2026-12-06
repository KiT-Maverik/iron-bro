import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "agent-checkpoints-omit-side-effect-state",
  "name": "Agent Checkpoints Omit Side-Effect State",
  "summary": "Resumable agent workflows restore plans without reliable knowledge of which external effects already occurred.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "agent-workflows",
    "agent-context"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A textual checkpoint may preserve goals but omit operation IDs, idempotency keys, pending outcomes and version consistency. After a crash, an agent can repeat an already committed write or skip a write whose response was lost.",
  "consequences": "Retries may double-send messages, duplicate transactions or consume resource budgets twice; inconsistent checkpoint writes can also mislead concurrent workers.",
  "detection": "Inspect the checkpoint schema, commit timing, recovery code and external write adapters. Interrupt a harmless operation just before and after its effect and examine how the resumed worker reconciles it. Check stale-writer protections. Stateless one-shot tasks are outside scope.",
  "recommendations": "Versioned checkpoints and a durable operation journal with pending, confirmed and uncertain outcomes can help safe continuation. Consider stable idempotency keys, external reconciliation and stale-writer protections according to the system's delivery guarantees; crash-boundary tests should establish which effects actually occurred.",
  "exceptions": "Fully idempotent, authoritatively reconciled task queues may already solve this without agent-owned checkpoint logic.",
  "supportingPublications": [
    "awesome-copilot-arch"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-architecture/SKILL.md",
    "skills/agent-architecture/references/execution-continuity.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
