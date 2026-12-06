import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "agent-tool-authorization-entrusted-to-prompts",
  "name": "Agent Tool Authorization Entrusted to Prompts",
  "summary": "Agent tools accept consequential operations even though their access restrictions exist only as model instructions.",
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
  "agentEnvironments": [
    "github-copilot"
  ],
  "problem": "An agent may be told not to touch certain accounts or tools while its dispatcher still executes any syntactically valid model-requested action. A conflicting retrieved instruction, mistaken plan or delegation can bypass prose; permissions are not enforced where the external effect occurs.",
  "consequences": "An accidental or manipulated tool call may disclose data or mutate records using the application's authority. Harmless prompt-following tests cannot guarantee enforcement under different input.",
  "detection": "Trace a sensitive tool call from model output to the executing handler. Check authorization against the authenticated principal, operation, resource and arguments before execution, including alternate routes and retries. Test a denied operation against a disposable fixture and verify no effect. Do not count a read-only capability-limited gateway as unguarded merely because it has no separate policy file.",
  "remediation": "Enforce scoped authorization inside the trusted gateway or tool handler, use least-privileged credentials and explicit approval for sensitive operations. Add negative integration tests proving denied calls never reach the protected operation, and log denials safely.",
  "exceptions": "Agents with no sensitive tools, or tools already restricted to exactly the permissible capability by an external enforcement layer, may not need a second control.",
  "supportingPublications": [
    "awesome-copilot-governance",
    "awesome-copilot-owasp"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-governance/SKILL.md",
    "skills/agent-owasp-compliance/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
