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
    agentEnvironments: ["github-copilot"],
    problem: "Applications embedding coding agents may enable a broad tool surface but omit a pre-execution permission handler or allow-all policy. Tool-call arguments can originate from model reasoning over untrusted content. If a shell command, file write or external mutation executes without a host-controlled policy check or explicitly delegated authority, the model's intent becomes the permission boundary.",
    consequences: "Prompt injection, tool misselection or an unexpected model output may modify code, disclose files or call external services beyond the operator's authorization. The application may also be unable to audit why a sensitive call was allowed.",
    detection: "Enumerate tools available to agent sessions and identify filesystem, shell, external-network and write capabilities. Inspect the Copilot SDK permission handler, pre-tool hooks, allowed tool lists and deployment defaults; simulate a disallowed invocation and changed arguments. Verify denial happens before execution, including calls from restored sessions and custom agents.",
    remediation: "Configure least-privilege tool exposure and a deny-by-default permission handler with explicit approval for high-impact operations. Recheck selected tool, resolved resource and arguments at execution time, provide deterministic refusal behavior, and verify with simulated direct tool requests plus an agent-facing injection test.",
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
