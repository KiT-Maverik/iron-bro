import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "unbounded-offset-pagination-degrades-on-deep-pages",
  name: "Deep OFFSET Pagination Repeatedly Scans Discarded Rows",
  summary: "An API repeatedly fetches deep pages using LIMIT/OFFSET against a large ordered result set, forcing the engine to process increasingly many skipped entries for each later page..",
  source: "ai",
  category: "PRF",
  areas: ["database","api","backend"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "An API repeatedly fetches deep pages using LIMIT/OFFSET against a large ordered result set, forcing the engine to process increasingly many skipped entries for each later page.",
  consequences: "Export, administration or infinite-scroll requests become progressively slower and load spikes during deep navigation; concurrent inserts/deletes can also cause inconsistent item boundaries between pages.",
  detection: "Inspect pagination SQL and response times by offset depth, ORDER BY stability, available indexes and EXPLAIN for shallow/deep pages. Verify the product needs sequential navigation rather than arbitrary page-number jumps.",
  remediation: "For sequential access use keyset/cursor pagination with a deterministic total order and a unique tie-breaker, e.g. (created_at,id), encoded into a stable cursor. Test forward/backward traversal, concurrent writes, null sorting, index usability and repeatability.",
  exceptions: "Small datasets, bounded shallow offsets and interfaces requiring arbitrary page-number jumps may reasonably retain OFFSET. Cursor traversal is not literally constant cost for every query, especially with expensive filters or joins.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/data-pagination.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
