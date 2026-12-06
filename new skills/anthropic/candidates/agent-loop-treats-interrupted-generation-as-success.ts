import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-loop-treats-interrupted-generation-as-success",
    name: "Agent Loop Treats Interrupted Generation as Success",
    summary: "A custom agent loop treats max-token, pause, context-limit or refusal responses as a completed assistant turn rather than applying the stop-reason-specific continuation or failure path.",
    source: "ai",
    category: "RLB",
    areas: [
      "agent-workflows",
      "model-integration"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An LLM message can end for reasons other than a completed answer or an executable tool call. When the harness reads only the message text or assumes every response is final, it can publish partial outputs, abandon server-tool resumptions or issue tools from a cut-off turn. This is a control-flow failure rather than a recommendation about one token limit.",
    consequences: "Users may receive incomplete artifacts labeled complete, important tool results may be lost, or the loop can spin with repeated truncated requests. A refusal may be silently suppressed, and a resumed tool operation may lose its session/container context.",
    detection: "Find the response handling switch or equivalent termination logic. Identify every stop_reason supported by the deployed API and simulate end_turn, tool_use, max_tokens, pause_turn, refusal and context-limit paths where applicable. Check that completion is reported only after the success path; verify retries/resumptions are bounded and preserve necessary state.",
    recommendations: "Implement explicit handling for each supported stop reason: execute complete validated tool calls on tool_use, publish final content only on true completion, resume supported pauses, recover from token/context limits with a changed strategy, and terminate on refusal. Persist required container/session IDs across resumed turns and add table-driven tests.",
    exceptions: "A one-shot application that intentionally exposes partial drafts may show them as partial if it labels them accurately. SDK-managed runners may already implement the lifecycle; confirm before adding redundant control flow.",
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
