import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "agent-side-effect-tools-execute-without-permission-gate",
    name: "Agent Side-Effect Tools Execute Without a Permission Gate",
    summary: "An agent can invoke shell, network or mutation tools in a host application without a permission decision appropriate to the operation and principal.",
    source: "ai",
    category: "SEC",
    areas: ["agent-workflows","tooling"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Applications embedding coding agents may enable a broad tool surface but omit a pre-execution permission handler or allow-all policy. Tool-call arguments can originate from model reasoning over untrusted content. If a shell command, file write or external mutation executes without a host-controlled policy check or explicitly delegated authority, the model's intent becomes the permission boundary.",
    consequences: "Prompt injection, tool misselection or an unexpected model output may modify code, disclose files or call external services beyond the operator's authorization. The application may also be unable to audit why a sensitive call was allowed.",
    detection: "Enumerate enabled agent tools and identify filesystem, shell, network and mutation capabilities. Inspect the host-side permission handler or execution hooks (for example Copilot SDK onPermissionRequest/onPreToolUse), tool allowlists, default allow/deny behavior and session resume paths. In an isolated test, request a prohibited operation including altered target arguments and confirm the host refuses it before any side effect, including when a custom sub-agent requests the same tool.",
    remediation: "Configure narrowly scoped tool exposure and a host-enforced permission policy with explicit approval where side effects are high-impact. Bind approval to the operation and actual resolved arguments, ensure authorization still applies to resumed sessions, and add adversarial tests for direct tool calls and prompt-injected requests. An intentionally unattended workflow can use preapproved, enforceable service policies rather than interactive prompts.",
    exceptions: "An intentionally unattended service can authorize a narrowly scoped fixed set of actions through a trusted service policy instead of interactive user approval. Read-only tools confined to non-sensitive data may be auto-approved after risk assessment.",
    supportingPublications: ["microsoft-skill-copilot-sdk","microsoft-skill-mcp-builder"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/copilot-sdk/SKILL.md",".github/skills/mcp-builder/reference/mcp_best_practices.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
