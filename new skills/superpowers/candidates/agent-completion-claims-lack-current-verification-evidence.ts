import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-completion-claims-lack-current-verification-evidence",
  "name": "Agent Completion Claims Lack Current Verification Evidence",
  "summary": "A coding agent reports a change as fixed, passing, or complete based on reasoning, old logs, or a subset of checks rather than fresh evidence for the current revision.",
  "source": "ai",
  "category": "AIE",
  "areas": [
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
  "problem": "Progress summaries and PR comments can say that tests or builds pass even if no complete command ran after the last code change, a command exited nonzero, or only a targeted test was executed while the project-wide suite had failures. Assertions about a change's safety are meaningful only when tied to the exact revision and scope verified. A claim about a narrowly scoped check is not wrong if it says so accurately.",
  "consequences": "An unverified change can be integrated despite failing tests, broken builds, or unresolved regressions. Owners and downstream agents may make decisions using a false status and have to rediscover the failures later.",
  "detection": "Inspect agent execution transcripts, CI checks, task reports, and PR notes for claims like 'all tests pass' or 'fixed'. Compare each claim with command, exit code, timestamp, target revision, and test scope. Identify whether edits occurred after the supporting run. Cross-check omitted failing checks, not just successful ones. Report a mismatch only when the claim exceeds the evidence available for that precise tree. When a tool response only acknowledges an operation, verify the requested external effect with a current readback or durable execution state before claiming completion.",
  "recommendations": "A completion claim is more dependable when grounded in the exact current revision, the verification command's scope and exit status, and evidence that the requested effect occurred. Depending on project policy, evidence may come from targeted local checks, complete CI gates or an authoritative external readback; unresolved checks and failed commands should remain explicit rather than be presented as a pass.",
  "exceptions": "Work in progress may truthfully report 'not tested' or 'targeted tests only'. A changed documentation file need not always trigger a full runtime suite when project policy explicitly scopes the checks. Trusted CI evidence for the exact commit may substitute for local execution when it covers the same claim.",
  supportingPublications: [
    "superpowers-skill-verification-before-completion",
    "superpowers-skill-test-driven-development",
    "awesome-copilot-arch",
    "awesome-copilot-agentic"
],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/verification-before-completion/SKILL.md",
    "skills/test-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
