import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-privileged-actions-bypass-trusted-approval-hooks",
    name: "Agent Privileged Actions Bypass Trusted Approval Hooks",
    summary: "An agent can perform irreversible or externally visible actions through a generic execution tool that bypasses the host's action-specific approval and authorization controls.",
    source: "ai",
    category: "SEC",
    areas: [
      "agent-workflows",
      "tooling"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A broad shell or unrestricted HTTP tool can express both safe reads and destructive writes. If a product relies on a separate confirmation UI or allowlist for a dedicated send/delete/deploy tool but the generic tool can achieve the same effect, the policy is not enforced at the actual execution boundary. LLM instructions to seek permission are not a substitute for host-side gating.",
    consequences: "The agent may send messages, modify production data or trigger deployments without the intended approval, whether from a mistake or untrusted instructions in retrieved content. Audit records may fail to capture which protected action occurred.",
    detection: "Enumerate sensitive side-effecting operations and all tools/capabilities the agent can invoke. For each protected action, trace both dedicated and generic shell/network/file routes and inspect trusted authorization/confirmation checks. In a sandbox, attempt to perform the same action through an alternate route and confirm it is rejected or intercepted before execution.",
    recommendations: "Move protected actions behind server/host-enforced policy checks, sandbox or restrict generic tools so bypass routes cannot reach the privileged resource, and use typed action tools for auditable approvals. Verify denied attempts do not change state and approved attempts produce a durable audit trail. Preserve legitimately needed general-purpose access only within authorized scope.",
    exceptions: "A fully user-authorized, isolated development sandbox may intentionally grant broad shell access. Do not require confirmation for every harmless local command; scope restrictions to meaningful privilege and side effects.",
    supportingPublications: [
      "anthropic-claude-api",
      "anthropic-claude-api-agent-design",
      "anthropic-claude-api-tool-use",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/claude-api/shared/agent-design.md",
      "skills/claude-api/shared/tool-use-concepts.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
