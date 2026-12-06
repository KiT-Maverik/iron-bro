import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-response-truncation-breaks-page-boundaries",
    name: "MCP Response Truncation Breaks Page Boundaries",
    summary: "A tool enforces an output size cap by cutting serialized text after pagination metadata was calculated, so items disappear or the advertised next page no longer matches what was delivered.",
    source: "ai",
    category: "CRS",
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
    problem: "Naively truncating a JSON or Markdown response by characters can split a record, invalidate JSON, or preserve a next cursor pointing beyond records the client never saw. The collection may have pagination but the rendered page is no longer a valid unit. The defect is in response rendering and cursor calculation, not in the absence of pagination itself.",
    consequences: "An agent or client can skip items, double-process items or fail to parse a response; missing data may be difficult to detect because the page still appears to have a continuation. Large individual records amplify the problem.",
    detection: "Follow response construction from query through serialization and cap enforcement. Force a page whose complete rendering exceeds the cap. Parse its machine-readable form, compare its item count and continuation against the records actually present, and advance to the next page. Test both human-readable and JSON paths when offered.",
    recommendations: "Reduce the number of complete records before rendering, recalculate all counts and continuation from the items actually emitted, and keep structured and textual representations synchronized. For an oversized single record, return a separate item-detail link or explicit size error rather than slicing it invisibly. Add boundary-size tests.",
    exceptions: "A deliberate preview or excerpt tool can truncate document bodies when it clearly labels truncation and offers a stable full-record fetch. The signal does not require preserving full content in an explicitly lossy preview.",
    supportingPublications: [
      "anthropic-mcp-builder",
      "anthropic-mcp-builder-typescript-v2",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/reference/node_mcp_server_v2.md",
      "skills/mcp-builder/SKILL.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
