import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "agent-generated-code-runs-with-host-privileges",
  "name": "Agent-Generated Code Runs with Host Privileges",
  "summary": "Model-influenced code reaches a shell or interpreter with host filesystem, network or secret access and no effective isolation.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "tooling"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Agents sometimes execute generated scripts inside the same privileged environment as their controller. Syntax validation, prompt filters or restricted interpreter globals do not isolate operating-system effects. The relevant failure is a reachable execution sink with insufficient runtime boundaries.",
  "consequences": "Unexpected code may modify workspace state, access credentials or contact remote systems; adversarial context can increase its likelihood.",
  "detection": "Follow generated text into eval, subprocess, shell or plugin execution. Identify the running identity, mounts, network access, secrets and resource limits. In a disposable runner try harmless prohibited reads and connections. Do not report fixed reviewed scripts merely because the application uses an interpreter.",
  "recommendations": "Isolation choices include a separate sandboxed runtime, least-privileged process or container with limited mounts, network access, ambient secrets and resource budgets. Structured tool interfaces may reduce unnecessary interpreter exposure. Evaluate the actual host trust model and verify isolation using harmless denied operations.",
  "exceptions": "Fixed scripts with independently controlled arguments and already isolated execution environments are not instances of this problem.",
  "supportingPublications": [
    "awesome-copilot-owasp"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-owasp-compliance/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
