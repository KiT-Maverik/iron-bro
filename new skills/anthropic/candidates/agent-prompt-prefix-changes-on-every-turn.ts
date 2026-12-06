import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-prompt-prefix-changes-on-every-turn",
    name: "Agent Prompt Prefix Changes on Every Turn",
    summary: "A multi-turn agent repeatedly changes bytes early in an otherwise stable cached prompt prefix, preventing reuse and causing unnecessary input processing.",
    source: "ai",
    category: "PRF",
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
    problem: "Prefix-based prompt caching matches exact serialized content up to cache boundaries. If a timestamp, randomly ordered tool definition, request-specific identifier or mutable rule is inserted near the start of the system/tools prefix on every turn, later stable instructions cannot be reused from the cache. Whether this is an actual problem depends on model support, prefix length and observed cache metrics.",
    consequences: "Long-running agent loops can incur higher input cost and latency as large stable instructions are reprocessed. Aggressive client-side rewriting may also interfere with preserved conversational state on systems enforcing prefix checks.",
    detection: "Instrument representative warmed-up sessions and record input_tokens, cache_read_input_tokens and cache_creation_input_tokens. Compare successive rendered system, tools and message-prefix bytes and locate the first unexpected divergence. Confirm cache eligibility, workspace, model, TTL and request concurrency before attributing misses to changing prompt assembly.",
    recommendations: "Keep stable tool schemas and system instructions byte-identical and ordered before volatile per-turn content. Append genuinely changing information later or use supported append-only mechanisms. Place cache breakpoints at stable boundaries, then rerun the same workload and verify improved cache reads without lowering task quality.",
    exceptions: "Short prefixes below the provider's caching threshold, unique one-shot prompts, expired TTLs or different workspaces may legitimately have low hit rates. Avoid adding caching complexity when measurements show no material benefit.",
    supportingPublications: [
      "anthropic-claude-api",
      "anthropic-claude-api-prompt-caching",
      "anthropic-claude-api-agent-design",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/claude-api/shared/prompt-caching.md",
      "skills/claude-api/shared/agent-design.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
