import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "frequent-selective-query-without-usable-index",
  name: "Frequent Selective Query Has No Usable Index",
  summary: "A recurrent PostgreSQL filter or join on a sizeable relation cannot use an index suited to its predicate, and actual plans repeatedly scan many rows to return few results.",
  source: "ai",
  category: "PRF",
  areas: ["database","backend"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "A recurrent PostgreSQL filter or join on a sizeable relation cannot use an index suited to its predicate, and actual plans repeatedly scan many rows to return few results. A sequential scan alone is not a defect; it is problematic when it dominates the real workload.",
  consequences: "As table size and query frequency increase, unnecessary reads inflate response latency, disk I/O and CPU load; concurrently running requests can exacerbate resource contention.",
  detection: "Find hot queries via application traces or pg_stat_statements; inspect WHERE/JOIN predicates, existing indexes and EXPLAIN (ANALYZE, BUFFERS) on representative safe data. Compare estimated/actual rows, execution time, selectivity and scan choice; avoid flagging small tables or queries that return most rows.",
  remediation: "Create or adapt an index with compatible columns/operators for demonstrated filters or joins, after assessing write rate, maintenance cost and alternative query rewrites. Build indexes online where supported, benchmark the same query and check writes and disk growth; remove truly redundant indexes.",
  exceptions: "Sequential scans are often optimal for small relations, broad result sets or cached data; index creation may hurt write-heavy workloads more than it helps.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/query-missing-indexes.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
