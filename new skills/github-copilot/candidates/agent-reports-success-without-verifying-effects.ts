import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "agent-reports-success-without-verifying-effects",
  "name": "Agent Reports Success Without Verifying Effects",
  "summary": "An agent claims a task is complete using only a tool response or its own narrative rather than evidence of the requested outcome.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "tests"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A successful API response may mean a request was accepted, not that the desired state exists. Generated explanations and old test logs likewise cannot establish completion for the current artifact or version.",
  "consequences": "Users may rely on missing deployments, uncommitted fixes or unverified deliverables. The cost depends on the side effect being claimed.",
  "detection": "Take one task with explicit acceptance criteria and trace the final claim to current files, test output or external readback. Simulate a tool returning success without an actual effect and stale evidence from an earlier version. Do not demand verification for a clearly advisory response.",
  "remediation": "Define per-task completion criteria and collect independent post-action evidence associated with the exact target and version. Report partial/unknown outcomes when checks are unavailable; test rejection of false success and stale artifacts.",
  "exceptions": "Advice and inherently nonobservable exploratory work need not present a verified execution claim.",
  "supportingPublications": [
    "awesome-copilot-arch",
    "awesome-copilot-agentic"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/agent-architecture/SKILL.md",
    "skills/agent-architecture/references/validation-loop.md",
    "skills/agent-architecture/references/execution-continuity.md",
    "skills/agentic-eval/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
