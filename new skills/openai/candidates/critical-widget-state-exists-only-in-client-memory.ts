import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "critical-widget-state-exists-only-in-client-memory",
  name: "Critical Widget State Exists Only in Client Memory",
  summary: "An interactive MCP widget treats hidden local component state as authoritative for important actions, leaving the server and model with stale or contradictory state.",
  source: "ai",
  category: "CRS",
  areas: ["frontend","mcp","model-integration"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["mcp"],
  agentEnvironments: ["chatgpt"],
  problem: "In an interactive agent-hosted app, a widget may maintain board, selection, edit, or transaction state only in local memory while tool calls operate on a server-side record and the model sees structured tool output. If those layers are never reconciled, the model can reason over old values and retries or widget remounts can resurrect a prior state. Ephemeral presentation choices are different from authoritative state for an important action.",
  consequences: "A repeated or host-initiated tool call can overwrite user edits, apply an action to the wrong version, or display a result inconsistent with the server's accepted operation. Data integrity and user trust suffer if authoritative state is ambiguous across widget, host, and server.",
  detection: "Trace the same user action through widget state updates, MCP tool request/response, structuredContent, and persisted server record. Test two sequential actions, retrying one call, remounting the widget, and receiving a delayed result. Compare versions/IDs and the next tool input; report only when action-critical data is absent from a reconciled shared source of truth, not when local state is merely cosmetic.",
  recommendations: "Choose the authoritative store for each field, return a concise stable state snapshot and version/event token from tools, reconcile client changes against that snapshot, and distinguish model-visible structuredContent from UI-only _meta. Handle conflicts or stale versions deliberately, and test remount/retry/late-response paths against the chosen consistency contract.",
  exceptions: "Transient hover, animation, local draft text, or purely single-user offline prototypes may safely remain widget-only when not used to authorize or persist consequential actions.",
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
