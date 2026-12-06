import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "composite-index-prefix-mismatches-workload",
  name: "Composite Index Column Order Does Not Match Query Predicates",
  summary: "A high-cost multi-column query needs an equality/range access pattern but existing composite indexes lead with columns not constrained effectively by the query.",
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
  problem: "A high-cost multi-column query needs an equality/range access pattern but existing composite indexes lead with columns not constrained effectively by the query. PostgreSQL's B-tree prefix and range rules limit how much the index can narrow the scan.",
  consequences: "Queries can read large index or heap ranges despite available indexes, spending unnecessary I/O and time as data grows.",
  detection: "Capture the actual query predicates, ORDER BY, selectivity and existing index definitions; inspect EXPLAIN (ANALYZE, BUFFERS) and row counts. Verify whether bitmap index combination, skip scans or other available plans already perform acceptably before marking an index inadequate.",
  remediation: "If measurements justify it, reorder or add a composite index with equality columns useful to the workload and subsequent range/sort keys; verify the plan, response latency and maintenance overhead. Avoid replacing an index needed by other query patterns without checking their plans.",
  exceptions: "Column order depends on selectivity, join strategy, skip-scan capability and workloads; separate indexes or a sequential scan can be optimal. Merely seeing a non-leading WHERE column is not enough evidence.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/query-composite-indexes.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
