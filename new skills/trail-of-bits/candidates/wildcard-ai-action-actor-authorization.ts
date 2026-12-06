import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "wildcard-ai-action-actor-authorization",
  "name": "Wildcard AI Action Actor Authorization",
  "summary": "An AI action with sensitive capabilities accepts wildcard GitHub actors on public issue or comment events.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "github-actions"
  ],
  "agentEnvironments": [
    "claude-code",
    "codex"
  ],
  "problem": "Configurations such as allowed_non_write_users or allow-users set to '*' can bypass an intended contributor access gate. On events external accounts can fire, anyone can invoke the AI. This is an authorization exposure, not proof of prompt injection on its own.",
  "consequences": "Unauthorised invocations may consume resources and supply malicious task text. If the agent also has privileged tools or secrets, the open trigger amplifies further vulnerabilities.",
  "detection": "Resolve action-specific allowlist configuration and the workflow on: events. Confirm non-collaborators can cause execution and record job permissions, secrets and permitted tools. Distinguish a push-only job, trusted named actors and bot-only allowances.",
  "remediation": "Replace wildcard allowlists with explicit actors or permission checks; keep public issue intake in a separate low-privilege workflow. Test invocation as a user with no write access and verify the privileged agent does not run.",
  "exceptions": "A public, resource-bounded read-only bot may deliberately permit everyone; do not infer severe security impact without real capabilities.",
  "supportingPublications": [
    "trail-of-bits-skill-agentic"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-d-pr-target-checkout.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-g-eval-of-ai-output.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-i-wildcard-allowlists.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
