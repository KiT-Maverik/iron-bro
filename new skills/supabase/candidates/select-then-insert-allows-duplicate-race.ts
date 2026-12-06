import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "select-then-insert-allows-duplicate-race",
  name: "Select-Then-Insert Flow Races on a Unique Business Key",
  summary: "Two concurrent requests check for absence of a record before inserting with separate statements, assuming the first SELECT guarantees uniqueness.",
  source: "ai",
  category: "RLB",
  areas: ["database","backend","api"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "Two concurrent requests check for absence of a record before inserting with separate statements, assuming the first SELECT guarantees uniqueness. A database unique constraint may reject one insert, or absent constraints may allow duplicates.",
  consequences: "Concurrent creation produces intermittent duplicate-key failures or duplicate logical records, potentially corrupting one-to-one settings, idempotency keys or job registration.",
  detection: "Trace existence checks and subsequent INSERT/UPDATE along with actual unique constraints. Run concurrent test requests for the same business key; establish whether duplicate rejection is handled as an intended idempotent outcome.",
  remediation: "Define the right unique constraint and use INSERT ... ON CONFLICT DO NOTHING/UPDATE or another atomic transaction pattern suited to the product's conflict semantics. Test concurrent requests and verify returned records and side effects are idempotent.",
  exceptions: "Existence checks used only for display are not defective. An explicit uniqueness error propagated to the caller may be intentional; ON CONFLICT DO UPDATE must not overwrite values when first-writer-wins semantics are required.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/data-upsert.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
