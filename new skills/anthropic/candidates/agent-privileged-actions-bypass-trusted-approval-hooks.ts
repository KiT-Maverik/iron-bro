import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
  "slug": "agent-privileged-actions-bypass-trusted-approval-hooks",
  "name": "Privileged Agent Tool Actions Bypass Trusted Authorization",
  "summary": "An agent or MCP client can perform privileged tool actions through an execution path lacking trusted authorization, relying on advisory annotations or bypassing operation-specific approval hooks.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "tooling",
    "mcp"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Privileged shell, network and MCP tools may be available without trusted per-operation authorization, or a generic executor may reach the same sensitive resource around a dedicated approval hook. MCP descriptions and annotations are advisory, not access-control enforcement. A model instruction, client confirmation UI or tool allowlist on only one route cannot establish which actions a direct or alternative tool caller is allowed to perform. A payment-agent path that infers recipient, amount or fees from directory recommendations or auto-confirms a transfer without action-specific authorization crosses this boundary even when a payment tool is otherwise correctly integrated.",
  "consequences": "A reachable unauthorized route may allow prompt-influenced tool calls to disclose private data, alter files, send messages or trigger deployments without the intended permission. The host may also miss meaningful audit details when direct MCP calls bypass its visible approval path. For financial tools, the unwanted action may move real funds to the wrong destination or with unintended terms; a pending approval or opened payment link is not a successful transfer.",
  "detection": "Enumerate sensitive operations and every dedicated, generic shell/network and direct MCP invocation path. Trace the actual executing principal, host permission hooks, server authorization, tool metadata and resolved arguments. In a sandbox, attempt a forbidden action through each route, including resumed sessions or subagents, and verify rejection occurs before its side effect. For money movement, resolve the funded account, exact recipient, amount, currency, fees and authorized standing limits. Inspect dry-run or approval-binding behavior; test changed transfer arguments, ambiguous recipients and payment-link or pending-approval outcomes without actually sending funds.",
  "recommendations": "Relevant approaches include trusted host/server authorization on the executable operation boundary, narrow permissions for generic tools, and approval decisions bound to principal, action and resolved arguments where appropriate. Tool annotations can inform user experience but cannot replace enforcement; denial and audit tests should cover alternate routes. Use an enforceable standing policy or bind a verified explicit approval to the exact transfer. Treat pending approval/payment-link states as incomplete, rather than bypassing confirmation.",
  "exceptions": "An intentionally unattended agent can use a preapproved, enforceable service policy rather than prompting a user for every action. An isolated disposable workspace may explicitly permit broad shell access. Harmless read-only operations do not automatically require interactive confirmation.",
  "supportingPublications": [
    "anthropic-claude-api",
    "anthropic-claude-api-agent-design",
    "anthropic-claude-api-tool-use",
    "microsoft-skill-copilot-sdk",
    "microsoft-skill-mcp-builder",
    "awesome-copilot-governance",
    "awesome-copilot-owasp",
    "stripe-skill-stripe-pay",
    "stripe-skill-stripe-directory"
  ],
  "reporter": null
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
