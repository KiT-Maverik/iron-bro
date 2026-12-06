import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-collection-tool-has-no-bounded-continuation",
    name: "MCP Collection Tool Has No Bounded Continuation",
    summary: "An MCP listing or search tool for a potentially large collection cannot return bounded pages with a reliable way to resume after the current page.",
    source: "ai",
    category: "RLB",
    areas: [
      "mcp",
      "api"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Returning all matching objects at once can exceed response or model-context budgets. Silently returning the first N objects without a continuation token loses the rest. In either case an agent cannot reliably traverse the collection while keeping bounded work per invocation. This applies to genuinely expandable datasets, not single-record reads.",
    consequences: "Large collections can cause timeouts, excess memory use, context overflow or incomplete reviews that appear comprehensive. An agent may repeatedly request the same first page or omit records without noticing.",
    detection: "Inspect list/search handlers and advertised pagination fields. Test the endpoint with more records than a normal response can include. Verify an enforced maximum limit, deterministic ordering or cursor semantics, a continuation value and a clear termination indicator. Resume through several pages and check for unexplained gaps or repeated results; consider concurrent collection updates.",
    recommendations: "Implement bounded limit plus stable cursor or offset pagination appropriate to the storage model. Return next cursor/offset, has-more metadata and any total only when meaningful. Apply limits before large materialization; document snapshot/ordering consistency and create traversal tests across multiple pages. Prefer immutable cursor snapshots for changeable datasets where supported.",
    exceptions: "Known-small bounded enumerations or a dedicated streaming/export endpoint with a documented consumer may not need page-based traversal. A total count is not required when it cannot be computed reliably.",
    supportingPublications: [
      "anthropic-mcp-builder",
      "anthropic-mcp-builder-best-practices",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/SKILL.md",
      "skills/mcp-builder/reference/mcp_best_practices.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
