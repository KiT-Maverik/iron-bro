import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "per-record-dependent-reads-create-n-plus-one-queries",
  name: "Per-Record Dependent Database Reads Produce N+1 Round Trips",
  summary: "A request first selects a list of entities, then issues a separate query inside a loop for each entity's related data, making database round trips scale with result size.",
  source: "ai",
  category: "PRF",
  areas: ["backend","database","api"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "A request first selects a list of entities, then issues a separate query inside a loop for each entity's related data, making database round trips scale with result size. This is costly when batches are large or latency to the database is significant.",
  consequences: "API latency, connection occupancy and query overhead grow linearly with list length, leading to timeouts or unnecessary database load under concurrency.",
  detection: "Trace SQL count and call stacks for the same endpoint with 1, 10 and 100 parent records. Inspect ORM lazy loading and compare query time/network latency; distinguish intentional streaming where related data is independently requested later.",
  remediation: "Batch related keys using IN/ANY with parameter binding, a join, loader or limited chunking; preserve cardinality and avoid cartesian multiplication or leaking data across tenant scopes. Benchmark query count, result semantics and memory for realistic parent sizes.",
  exceptions: "A small bounded list, low-latency local database or endpoint that lazily loads only requested items may not warrant restructuring. A giant join is not automatically better than several measured batches.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/data-n-plus-one.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
