import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "mcp-implementation-untested-through-agent-tool-use",
    name: "MCP Implementation Untested Through Agent Tool Use",
    summary: "An MCP server has unit tests for individual handlers but no representative evaluation showing an agent can discover and combine tools to complete real tasks.",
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
    detection: "Inspect the MCP test suite and evaluation fixtures for agent-driven multi-tool scenarios, tool discovery, pagination, ambiguous tool choice and independent expected results. Check whether tasks use stable read-only fixtures and whether tests capture final-answer correctness and significant tool-call failures, rather than checking only that each endpoint responds.",
    remediation: "Add a small, diverse evaluation suite using controlled data and verifiable outcomes, including tasks that require multiple tools, pagination and recovery from a benign error. Capture transcripts, tool arguments and outcome checks in a safe fixture environment. Run it in CI or an explicit pre-release gate, and retain unit tests for handler logic.",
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
