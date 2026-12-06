import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "agent-platform-migration-silently-drops-behavior",
  name: "Agent Platform Migration Silently Drops Behavior",
  summary: "Migrating an agent workspace between hosts preserves files but loses essential hooks, permission rules, skills, or MCP configuration semantics without an explicit compatibility check.",
  source: "ai",
  category: "AIE",
  areas: ["agent-workflows","agent-context","tooling"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: ["codex","claude-code"],
  problem: "Agent hosts represent instructions, commands, hooks, subagents, sandbox settings, and MCP servers differently. A mechanical converter can create plausible target files while silently discarding unsupported lifecycle hooks, changing execution permissions, overwriting unrelated config, or moving commands to a surface with different invocation semantics. File existence is not equivalent to preserved agent behavior, especially where hooks or tools enforce quality and safety.",
  consequences: "The migrated agent may skip a required gate, lose access to a tool, invoke an action at a different point in the workflow, or violate expected isolation; the project might appear functional until a higher-risk task runs. Overwriting unrelated target settings can also break existing workflows.",
  detection: "Inventory active source instructions, skills, commands, hooks, agents, MCP servers, and permission settings, including user and project scopes. Compare them with generated target files and a converter's report; classify each as equivalent, changed semantics, intentionally unsupported, or missing. Execute targeted safe tests for important hook triggers, tool availability, sandbox constraints, and skill routing. Verify unrelated target configuration entries survived. Do not assume a simple filename match means behavior is equivalent.",
  recommendations: "Translate supported behaviors into the destination host's native configuration; annotate unsupported hooks or plugins as manual-review items rather than silently simulating them. Preserve unrelated existing settings and require explicit scope for replacement/deletion. Run target validation plus behavior-focused smoke tests and produce a mapping report for residual semantic differences before declaring migration complete.",
  exceptions: "A deliberate partial migration that documents unsupported features and obtains acceptance may be adequate. Inactive source artifacts, environment-specific plugins no longer needed, and purely cosmetic prompt differences need not be replicated.",
  supportingPublications: ["openai-skill-migrate-to-codex"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/migrate-to-codex/SKILL.md","skills/.curated/migrate-to-codex/references/differences.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
