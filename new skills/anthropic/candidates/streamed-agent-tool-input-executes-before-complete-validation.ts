import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "streamed-agent-tool-input-executes-before-complete-validation",
    name: "Streamed Agent Tool Input Executes Before Complete Validation",
    summary: "An agent runner acts on partially streamed tool-call arguments before the final stop reason and schema have been checked, allowing incomplete or malformed inputs to trigger real operations.",
    source: "ai",
    category: "SEC",
    areas: [
      "model-integration",
      "agent-workflows"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Fine-grained tool streaming can expose input fragments before the model has completed a tool_use block. Some parsers produce a syntactically valid but incomplete object when generation is interrupted; eagerly streaming does not imply arguments are semantically valid. A manual runner that executes early or trusts tolerant parsing crosses a dangerous trust boundary.",
    consequences: "A partial write target, missing filter or defaulted value may cause unintended file modifications, external mutations or wrong queries. The risk is greatest for state-changing tools and when a max-token cutoff or interrupted stream is treated as normal completion.",
    detection: "Trace the stream event loop, the point at which tools execute, the model stop_reason and the schema validation path. Simulate fragmented JSON, missing required fields, a max_tokens cutoff and refusal/pause conditions. Verify no handler runs until a completed tool_use turn is identified and the full parsed input passes runtime validation.",
    recommendations: "Accumulate tool input until message completion, require the appropriate tool-use stop reason, parse strictly and validate against the tool's runtime schema before invoking a handler. Return a recoverable invalid-input tool result or retry the turn according to SDK semantics, with bounded retries. Gate mutating tools separately and add tests for truncated streams.",
    exceptions: "A vetted typed tool runner that already enforces completion and validation may satisfy the requirement. Streaming display of argument fragments without execution is not itself a defect.",
    supportingPublications: [
      "anthropic-claude-api",
      "anthropic-claude-api-tool-use",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/claude-api/SKILL.md",
      "skills/claude-api/shared/tool-use-concepts.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
