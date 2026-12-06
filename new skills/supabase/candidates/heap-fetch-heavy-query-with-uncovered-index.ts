import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "heap-fetch-heavy-query-with-uncovered-index",
  name: "High-Volume Indexed Query Still Performs Expensive Heap Fetches",
  summary: "A frequently executed selective lookup finds matching index entries but repeatedly visits heap pages for a few stable projected columns, and heap access dominates latency.",
  source: "ai",
  category: "PRF",
  areas: ["database"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "A frequently executed selective lookup finds matching index entries but repeatedly visits heap pages for a few stable projected columns, and heap access dominates latency. A covering index may help only when visibility map state permits index-only scans.",
  consequences: "Repeated heap reads can magnify random I/O and buffer pressure under read-heavy load, even if the filtering predicate already uses a B-tree index.",
  detection: "Inspect real SELECT projection, table churn, index definition and EXPLAIN (ANALYZE, BUFFERS) Heap Fetches. Confirm projected columns are fixed, index-only scans can use all required values and the table is sufficiently all-visible for a benefit.",
  remediation: "Benchmark an INCLUDE covering index with only necessary non-key columns, or reduce projection; compare heap fetches, index size and update overhead. Use normal statistics/vacuum practices and roll back if a wider index increases costs.",
  exceptions: "Frequently updated tables, wide included values, tiny results and read paths dominated by other work often see little benefit. Index-only scans are not guaranteed simply because a covering index exists.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/query-covering-indexes.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
