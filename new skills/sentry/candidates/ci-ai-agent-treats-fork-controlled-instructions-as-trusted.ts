import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "ci-ai-agent-treats-fork-controlled-instructions-as-trusted",
    "name": "CI AI Agent Treats Fork-Controlled Instructions as Trusted",
    "category": "SEC",
    "areas": [
        "ci-cd",
        "agent-context",
        "agent-workflows"
    ],
    "summary": "A repository automation agent receives instruction files or comments controlled by an external PR author as if they were trusted operating policy while possessing write-capable tools.",
    "problem": "AI review actions commonly read CLAUDE.md, AGENTS.md, tool examples or PR descriptions. When untrusted fork content is allowed to redefine tool permissions, review conclusions or next steps, an adversary may redirect the agent's behavior. This finding requires both a concrete untrusted instruction ingress and the ability to affect privileged side effects; quoting injection examples in a security test is not enough.",
    "consequences": "An agent may post misleading approvals, modify trusted files, disclose configured secrets or trigger unwanted commands. Actual impact depends on host guardrails and whether the model follows the attempted redirection.",
    "detection": "Trace the CI trigger, checkout ref, agent invocation, loaded instruction/config paths and tool permissions. Identify which text an external actor can alter and whether the wrapper treats it as authoritative. Examine untrusted-example handling, read/write token scopes and external-user allowlists. Use harmless sandboxed instruction-conflict tests to check the boundary; record uncertainty rather than assuming every model obeys hostile text.",
    "remediation": "Run external PR analysis with read-only credentials and constrained tools; load trusted instructions from the protected base ref, treat PR content as data, and require explicit authorization/approval for write operations. Add adversarial tests where PR files attempt to override review policy and verify no privileged side effects occur.",
    "exceptions": "A read-only agent that merely summarizes externally provided instructions, or content that a trusted maintainer explicitly approved, is not equivalent to an untrusted agent with write privileges. Text containing prompt-injection syntax in documentation can be benign.",
    "tools": [
        "github-actions"
    ],
    "agentEnvironments": [
        "claude-code",
        "github-copilot",
        "codex"
    ],
    "source": "ai",
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "supportingPublications": [
        "getsentry-skill-gha-security-review",
        "getsentry-skill-skill-scanner"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/gha-security-review/SKILL.md",
        "skills/gha-security-review/references/ai-prompt-injection-via-ci.md",
        "skills/skill-scanner/SKILL.md",
        "skills/skill-scanner/references/prompt-injection-patterns.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
