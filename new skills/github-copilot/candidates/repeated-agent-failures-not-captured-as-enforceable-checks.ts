import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "repeated-agent-failures-not-captured-as-enforceable-checks",
  "name": "Repeated Agent Failures Not Captured as Enforceable Checks",
  "summary": "A repository-specific invariant is repeatedly violated by coding agents because no durable verification gate catches it.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-context",
    "agent-workflows",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Teams may discuss recurring agent mistakes in transient chats or prose without translating the checkable rule into a test, linter, schema or CI gate. A missing AGENTS.md file alone is not evidence of this problem.",
  "consequences": "Reviewers repeat the same corrective work and regressions re-enter the codebase after context resets.",
  "detection": "Find at least two concrete incidents or PR feedback examples of the same violation. Identify the invariant and run the existing checks against a minimal invalid example. Verify whether current rules are enforceable; exclude one-off subjective disputes.",
  "remediation": "Encode the invariant in a targeted test, static check or CI guard, alongside concise source-controlled agent guidance when needed. Prove that the new gate rejects the known invalid case and accepts legitimate variations.",
  "exceptions": "Ambiguous one-off judgment calls may require human review rather than a brittle automated rule.",
  "supportingPublications": [
    "awesome-copilot-harness"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/harness-engineering/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
