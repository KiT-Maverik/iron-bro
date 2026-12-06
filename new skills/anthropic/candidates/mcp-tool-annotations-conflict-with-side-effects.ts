import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-tool-annotations-conflict-with-side-effects",
    name: "MCP Tool Annotations Conflict With Side Effects",
    summary: "An MCP tool is advertised as read-only, non-destructive or repeat-safe even though some reachable execution paths mutate state, overwrite data or repeat side effects.",
    source: "ai",
    category: "SEC",
    areas: [
      "mcp"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Tool annotations are advisory signals to clients and agents, not enforcement. When hints contradict handlers, a host may treat a write as low-risk and permit it without an appropriate confirmation or audit path. Conditional side effects matter too: an operation that normally reads but repairs or creates resources on demand is not necessarily read-only.",
    consequences: "Depending on client policy, users may experience unauthorized or surprising writes, duplicate external actions on retry, or loss of data. Even a cautious client may provide a misleading explanation of what an invocation will do.",
    detection: "Inspect each MCP tool's read/write annotations, name, description and argument schema against all handler branches and downstream effects. In a test environment, invoke a purported read or safe action that writes, deletes or accesses a broader resource scope and inspect persistent state. Verify the host's approval behavior; ordinary access metrics alone do not prove a user-facing mutation.",
    recommendations: "Correct each annotation to describe the least-safe reachable behavior and split read and mutation operations when that makes policies enforceable. Enforce authorization, idempotency and user approval on the server or trusted host as required; do not depend on hints as a security boundary. Test side-effect paths and client approval behavior after changes.",
    exceptions: "An annotation may conservatively declare a potentially destructive action even when most calls only read. Logging or internal metrics that do not mutate the user's target resource do not automatically make a query a destructive write.",
    supportingPublications: ["anthropic-mcp-builder", "anthropic-mcp-builder-best-practices", "anthropic-mcp-builder-typescript-v2", "openai-skill-chatgpt-apps"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/reference/mcp_best_practices.md",
      "skills/mcp-builder/reference/node_mcp_server_v2.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
