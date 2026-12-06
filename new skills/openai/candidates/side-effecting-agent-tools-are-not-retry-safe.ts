import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "side-effecting-agent-tools-are-not-retry-safe",
  name: "Side-Effecting Agent Tools Are Not Retry-Safe",
  summary: "An agent-accessible write tool repeats or corrupts a real-world action when the same invocation is retried after an uncertain response.",
  source: "ai",
  category: "RLB",
  areas: ["mcp","api","model-integration"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["mcp"],
  agentEnvironments: ["chatgpt"],
  problem: "Agent hosts can retry tool calls after network errors, re-entry, UI actions, or ambiguous timeouts. If a server treats every repeated write request as a new purchase, notification, mutation, or state transition, one intended action can happen twice. A tool whose documented operation is increment or append may legitimately be non-idempotent, but its retry semantics must be explicit and its caller must be able to avoid accidental duplication.",
  consequences: "Transient transport failures may produce duplicate records, charges, messages, or irreversible changes; a client may wrongly report failure after the original write actually succeeded. Without stable operation identity, later reconciliation cannot reliably tell whether a retry should execute or return the earlier outcome.",
  detection: "Locate MCP/tool descriptors and implementations with external or persistent side effects. Trace request identifiers, deduplication storage, transaction boundaries, and caller retry policy. In a safe test environment, send the same logical action twice with an injected timeout between processing and response; compare persisted state and returned results. Check whether intentional repeat operations use a distinct request identity. Confirm the tool is a write operation before reporting.",
  recommendations: "Introduce an idempotency key or stable operation identifier for actions that must execute at most once per intent, store/retrieve the prior result atomically where needed, and return explicit status on duplicates. For inherently non-idempotent operations, expose that behavior, require clear intent/confirmation as appropriate, and provide a lookup or reconciliation step after ambiguous failures. Test retries, concurrent duplicates, and safe intentional repetition.",
  exceptions: "Pure reads and deterministic transforms are naturally retry-safe. A strictly local, disposable prototype or a documented counter/increment operation may intentionally allow repeated effects, provided consumers can identify each distinct intent and risk is acceptable.",
  supportingPublications: ["openai-skill-chatgpt-apps"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/chatgpt-apps/SKILL.md","skills/.curated/chatgpt-apps/references/interactive-state-sync-patterns.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
