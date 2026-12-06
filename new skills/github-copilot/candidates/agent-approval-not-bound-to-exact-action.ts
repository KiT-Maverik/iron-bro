import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "agent-approval-not-bound-to-exact-action",
  "name": "Agent Approval Not Bound to the Exact Action",
  "summary": "An approval can be reused after a tool call's target, arguments or execution context changes.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "mcp"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "If approval records capture only a narrative summary instead of an exact operation, resource, parameter set, identity and validity window, the executor may honor an approval for a different effect. Resumed sessions and retries can also replay stale approval records.",
  "consequences": "An approved read or limited write can become an unauthorized deployment, disclosure or destructive operation while appearing approved to the user.",
  "detection": "Trace approval creation through the final tool handler. Compare all security-relevant values, including target, flags, execution count and expiry. Safely test substitution of a target, force option and replayed approval. Verify the trusted execution layer rejects the mismatch.",
  "recommendations": "Possible safeguards include binding a trusted approval to an exact operation, principal, resolved arguments, target, validity window and use count. Atomic consumption or replay-resistant authorization may matter for mutating work; controlled substitution and resume tests can show whether this boundary is effective.",
  "exceptions": "Explicit standing grants may be appropriate if their scope is clear and independently enforced. Low-risk read-only actions may not require human approval.",
  "supportingPublications": [
    "awesome-copilot-approve",
    "awesome-copilot-arch"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/verify-agent-action/SKILL.md",
    "skills/agent-architecture/SKILL.md",
    "skills/agent-architecture/references/validation-loop.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
