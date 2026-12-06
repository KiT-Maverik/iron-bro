import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "privileged-ai-agent-reviews-untrusted-pr-head",
  "name": "Privileged CI Agent Trusts Instructions from Untrusted Pull Requests",
  "summary": "An AI code-review agent with privileged tools or credentials treats fork-controlled PR instructions, documentation or comments as authoritative policy.",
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
    "codex",
    "gemini-cli"
  ],
  "problem": "CI review workflows can load attacker-controlled PR head files, AGENTS.md, CLAUDE.md, comments or tool examples into an AI agent. A pull_request_target workflow with an untrusted head checkout is one high-risk form, but other privileged review flows can also consume lower-trust content. If that content overrides trusted host instructions, tool permissions or review decisions, an adversary can steer a write-capable agent across the intended boundary. Reading an inert injection example is not by itself a vulnerability.",
  "consequences": "An agent influenced by fork-authored instructions may publish misleading approval, modify protected files, invoke privileged operations or disclose accessible secrets. Whether these effects are possible depends on exact tool enforcement and trusted runner scope.",
  "detection": "Trace workflow event, checkout ref, AI invocation, base-branch policy files, PR comments, skill-loading paths and actual read/write token and tool permissions. Determine which instructions the contributor can edit and whether the host treats them as higher trust. Use harmless conflicting-instruction tests in a sandbox to verify unauthorized actions stay denied. Inspect both pull_request_target and any other privileged event that consumes fork data.",
  "recommendations": "Consider keeping trusted agent instructions at protected refs and marking external PR content as data. Constrain review agents to read-only capabilities when appropriate, enforce permission decisions at the host boundary, and require trusted approval before writes or sensitive tool calls. Test common PR instruction-injection routes and validate that denied operations have no side effects.",
  "exceptions": "Genuinely read-only unprivileged reviewers, approved maintainers' instructions and verified host isolation can justify ingesting arbitrary PR text. A documented security-test payload is not evidence the agent executed it.",
  "supportingPublications": [
    "trail-of-bits-skill-agentic",
    "getsentry-skill-gha-security-review",
    "getsentry-skill-skill-scanner"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-d-pr-target-checkout.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
