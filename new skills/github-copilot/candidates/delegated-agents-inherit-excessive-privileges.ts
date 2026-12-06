import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "delegated-agents-inherit-excessive-privileges",
  "name": "Delegated Agents Inherit Excessive Privileges",
  "summary": "Delegated agents inherit broad service credentials or tool access exceeding the capability required for their subtask.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "model-integration"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A parent orchestrator may pass the same privileged identity to all workers and rely on role descriptions to limit each worker. Without a server-enforced reduction in scope, a narrowly assigned delegate can perform unrelated operations or access another tenant.",
  "consequences": "A confused or compromised worker can exercise the parent's full authority, widening the blast radius of a single subtask failure.",
  "detection": "Map delegation and credential propagation; compare worker requirements to actual API roles and permitted tools. Test denied cross-worker and cross-tenant requests using fixtures. Do not flag a shared process if the backend independently enforces resource- and task-scoped permissions.",
  "remediation": "Issue short-lived delegated capabilities or scoped credentials and enforce resource authorization for every operation. Prevent delegates from minting broader grants. Test nested delegation and retry behavior for privilege escalation.",
  "exceptions": "A single fully trusted worker without distinct resources may not need a separate identity. Shared credentials with verified per-operation restrictions can be adequate.",
  "supportingPublications": [
    "awesome-copilot-owasp",
    "awesome-copilot-governance"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-owasp-compliance/SKILL.md",
    "skills/agent-governance/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
