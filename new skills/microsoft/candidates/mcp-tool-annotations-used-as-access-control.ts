import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "mcp-tool-annotations-used-as-access-control",
    name: "MCP Tool Annotations Used as Access Control",
    summary: "An MCP implementation relies on tool description or read-only/destructive annotations to prevent unauthorized actions rather than enforcing policy in executable code.",
    source: "ai",
    category: "SEC",
    areas: ["mcp","agent-workflows"],
    architectureStyles: ["microservices"],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Tool annotations describe intended behavior to an agent host but do not constrain a malicious, buggy or differently implemented client. A handler may be labeled read-only or require confirmation in documentation yet still execute a write whenever its endpoint is invoked. This is a policy enforcement gap only when callers can reach a meaningful side effect or protected resource.",
    consequences: "Unexpected writes, costly operations or data exposure can occur if a client ignores annotations or a prompt-injected agent chooses a dangerous tool. The server cannot establish which action was actually authorized.",
    detection: "Inventory tools with writes, privileged reads and external side effects. Compare tool annotations with handler code, identity checks, approval gates and audit logs. Invoke sensitive handlers without model mediation in a test environment and verify the server rejects unauthorized calls; do not assume a description string or client confirmation is a server-side guarantee.",
    remediation: "Place authentication, resource authorization and operation preconditions in the handler or its trusted gateway. For human approval requirements bind a specific approved operation, arguments and principal to an expiring authorization decision. Keep tool annotations accurate for discovery, but add denial tests that bypass the agent UI.",
    exceptions: "For a public, read-only tool with no privileged data or side effects, annotations may adequately communicate usage. Client-side approval can be an additional UX safeguard, but cannot substitute for server controls where server authorization is required.",
    supportingPublications: ["microsoft-skill-mcp-builder"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/mcp-builder/SKILL.md",".github/skills/mcp-builder/reference/mcp_best_practices.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
