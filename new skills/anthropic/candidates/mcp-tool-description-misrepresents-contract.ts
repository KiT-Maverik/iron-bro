import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-tool-description-misrepresents-contract",
    name: "MCP Tool Description Misrepresents Its Contract",
    summary: "An MCP tool's advertised description or parameter documentation is ambiguous or inconsistent with the operations, constraints and results its handler actually supports.",
    source: "ai",
    category: "AIE",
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
    problem: "A coding agent often chooses an MCP tool using only its exposed schema and descriptions. If two tools have indistinguishable names, a description omits the intended use case, or parameters and response meaning are described inaccurately, the agent may choose the wrong operation or form invalid calls. Documentation hidden in code comments is not necessarily exposed to the caller.",
    consequences: "An agent can skip useful tools, repeatedly invoke failing ones, mistake a partial result for a complete answer, or perform an unintended write if the advertised action differs from the handler. The actual risk depends on available tools and whether execution is separately gated.",
    detection: "Obtain the protocol-exposed tool list, argument schemas and annotations rather than reading source comments alone. Compare each description and property description with handler logic, error paths and sample results. Use representative user intents and inspect the selected tool and arguments; confirm any mismatch can affect invocation or interpretation.",
    recommendations: "Give the tool a distinct action-oriented name and a description specifying when to call it, what it returns, important limits and when to prefer a sibling. Describe constrained parameters and success/error semantics. Keep descriptions synchronized with implementation and add tool-selection plus contract tests against the exposed schema.",
    exceptions: "Very narrow, self-evident tools in an environment with deterministic routing may need little prose. Do not flag stylistic naming differences that have no observable ambiguity or mismatch.",
    supportingPublications: [
      "anthropic-mcp-builder",
      "anthropic-mcp-builder-best-practices",
      "anthropic-mcp-builder-typescript-v2",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/SKILL.md",
      "skills/mcp-builder/reference/mcp_best_practices.md",
      "skills/mcp-builder/reference/node_mcp_server_v2.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
