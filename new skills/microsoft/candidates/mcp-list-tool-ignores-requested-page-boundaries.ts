import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "mcp-list-tool-ignores-requested-page-boundaries",
    name: "MCP List Tool Ignores Requested Page Boundaries",
    summary: "A list or search tool returns an unbounded result set, ignores its limit or supplies no continuation mechanism despite a potentially large collection.",
    source: "ai",
    category: "PRF",
    areas: ["mcp","api"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An agent-facing API that returns hundreds or thousands of records in one tool result can consume the agent's context and hide the subset relevant to its task. The failure occurs when an endpoint reads an unbounded collection or clamps nothing, and when clients cannot resume safely because the next cursor or offset is absent or inconsistent.",
    consequences: "Large payloads increase latency and token cost, may truncate results, and can stop an agent from completing a multi-page investigation. Under concurrent inserts, unstable ordering may also cause skipped or duplicated items when offset pagination is used.",
    detection: "Find MCP tools returning arrays or search results. Inspect default page sizes, maximum limits, stable sort keys, next_cursor/next_offset and has_more semantics. Test a dataset above the default and maximum limit, invalid limits, a final page, and changes between page requests. Compare returned record counts with requested limits and ensure continuation is feasible.",
    remediation: "Enforce a documented server-side maximum and a sensible default, return a stable deterministic ordering and explicit continuation metadata. Prefer cursor pagination over mutable offsets when rows are inserted frequently. Add boundary and continuity tests, and avoid returning complete record bodies when compact summaries meet the query.",
    exceptions: "Small, statically bounded lookups can return everything without pagination. A streaming export or bulk transfer endpoint may deliberately be unbounded for a non-agent consumer if it has separate authorization, resource budgets and explicit semantics.",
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
