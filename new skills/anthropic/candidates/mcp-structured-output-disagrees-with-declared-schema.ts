import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-structured-output-disagrees-with-declared-schema",
    name: "MCP Structured Output Disagrees With Declared Schema",
    summary: "An MCP tool advertises an output schema but emits inconsistent structuredContent or a mismatched text representation of the same supposed result.",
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
    problem: "Clients may rely on the declared shape of structured tool output. If an outputSchema is advertised but a success path omits matching structuredContent, or if upstream response data violates the schema, consumers may reject the result. Divergent JSON text and structuredContent can give agents and programs different answers to the same call.",
    consequences: "Valid operations appear to fail at the protocol boundary; clients may parse wrong fields, miss records or make subsequent decisions from contradictory representations. The failure can be intermittent when only particular upstream records violate the contract.",
    detection: "Enumerate successful output branches for tools advertising outputSchema. Execute representative and edge-case responses, validating structuredContent against the advertised schema and comparing its normalized JSON to any text JSON content. Include upstream nulls, optional fields and unexpected properties. Distinguish declared-JSON tools from intentionally Markdown-only tools.",
    recommendations: "Build the result from one validated domain object, parse or validate upstream data before serializing, and include schema-conformant structuredContent on every declared JSON success path. Generate text JSON from the same object; use explicit errors for invalid upstream data. Test the contract as exposed to an MCP client.",
    exceptions: "A tool that only promises human-readable Markdown need not declare an outputSchema. A text summary may intentionally omit details if it is explicitly labeled a summary rather than a JSON mirror.",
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
