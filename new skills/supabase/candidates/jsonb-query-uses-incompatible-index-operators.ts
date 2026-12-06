import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "jsonb-query-uses-incompatible-index-operators",
  name: "JSONB Query Operators Cannot Use the Existing Index",
  summary: "A frequent JSONB containment or path-expression filter on a substantial table is backed by an index whose access method or expression does not support the SQL operator being used.",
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
  problem: "A frequent JSONB containment or path-expression filter on a substantial table is backed by an index whose access method or expression does not support the SQL operator being used. A plain B-tree over the JSONB value does not accelerate arbitrary @> containment, and a whole-column GIN index may not serve ->> comparisons.",
  consequences: "Production searches repeatedly scan large JSON documents or tables, raising query latency and CPU use as data grows.",
  detection: "Collect the exact JSONB predicates (@>, ?, ->>, etc.), operator classes, index expressions and EXPLAIN (ANALYZE, BUFFERS) plans. Check whether the selectivity and query frequency justify an index; verify planner and expression matching under realistic data.",
  remediation: "Select GIN and its operator class for the actual containment/existence operators or a functional B-tree index for an extracted scalar equality filter. Benchmark index effectiveness, storage and write amplification; do not layer every possible JSONB index indiscriminately.",
  exceptions: "Small tables, rare searches, nonselective filters and alternative indexes already used effectively are valid reasons to keep existing access. jsonb_path_ops and default jsonb_ops support different operator families.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/query-index-types.md","skills/supabase-postgres-best-practices/references/advanced-jsonb-indexing.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
