import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "multirow-transaction-lock-order-inconsistency",
  name: "Concurrent Multi-Row Transactions Acquire Locks in Conflicting Orders",
  summary: "Two or more transaction paths update overlapping resources in different acquisition orders, creating a cyclic wait under concurrency (for example transferring balances by locking source then destination).",
  source: "ai",
  category: "RLB",
  areas: ["database","backend"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "Two or more transaction paths update overlapping resources in different acquisition orders, creating a cyclic wait under concurrency (for example transferring balances by locking source then destination). This is an application-level lock ordering defect, not evidence from a single deadlock counter alone.",
  consequences: "PostgreSQL aborts at least one transaction with a deadlock error; without correct retry/atomicity handling, users experience failed transfers or partially coordinated workflows.",
  detection: "Trace transaction statements and row-lock acquisition order across call paths; correlate deadlock logs, pg_stat_database deadlocks and overlapping row keys. Reproduce with two transactions in opposite directions and check whether the service retries the entire transaction safely.",
  remediation: "Acquire needed locks in a consistent total order based on a stable key, or redesign operations as a safe atomic statement when semantics permit. Bound retries for SQLSTATE 40P01 and verify under a concurrency stress test with invariant checks.",
  exceptions: "Unrelated resources that never overlap cannot form this cycle. Some deadlocks are inevitable in complex workloads and controlled transaction retries may be an acceptable strategy; do not rewrite one isolated incident without a reproducible cause.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/lock-deadlock-prevention.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
