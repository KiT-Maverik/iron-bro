import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "mcp-implementation-untested-through-agent-tool-use",
    name: "MCP Implementation Untested Through Agent Tool Use",
    summary: "An MCP server exposes multiple tools to autonomous agents, but its verification never exercises representative tasks that require the agent to discover, select and compose those tools.",
    source: "ai",
    category: "TST",
    areas: ["mcp","tests"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A set of technically functional endpoints can still be unusable to a language-model client because tool descriptions are ambiguous, outputs are too large, required operations are missing or the sequence is difficult to infer. If release criteria never exercise realistic multi-step tasks with stable answer oracles, these failures remain invisible despite endpoint-level coverage.",
    consequences: "Users may receive wrong answers, incomplete operations or repeated irrelevant tool calls. Failures emerge only after deployment and are hard to isolate without an observable expected answer and call trace.",
    detection: "Inspect unit tests, client integration tests and agent evaluation fixtures, including test artifacts outside the MCP repository. Identify realistic user tasks that require discovery, multi-tool composition, pagination or recovery; attempt at least one with controlled fixtures and a stable independent expected outcome. Confirm whether a meaningful task is untested or fails because of tool usability, rather than reporting solely because one evaluation framework is absent.",
    remediation: "Introduce a small set of controlled, stable agent-led tasks with independent expected answers and realistic multi-tool paths. Evaluate final answers, tool discovery and failure/recovery behavior, keep tool logs redacted, and use a release or CI gate where feasible. Retain deterministic handler tests, and keep scenario count proportional to actual tool complexity.",
    exceptions: "An internal MCP tool invoked exclusively by deterministic code may not require LLM task evaluations. A trivial one-shot tool can justify a narrower scenario set; don't demand a fixed question count when fewer cases cover its real use.",
    supportingPublications: ["microsoft-skill-mcp-builder"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/mcp-builder/SKILL.md",".github/skills/mcp-builder/reference/evaluation.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
