import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "parallel-job-workers-block-on-first-queued-row",
  name: "Queue Workers Compete for the Same Locked Pending Job",
  summary: "Multiple PostgreSQL-backed job workers all select the oldest pending row FOR UPDATE without a nonblocking claim strategy, so idle workers wait on a row already reserved by another worker even when other jobs are available..",
  source: "ai",
  category: "RLB",
  areas: ["database","backend","data-pipelines"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "Multiple PostgreSQL-backed job workers all select the oldest pending row FOR UPDATE without a nonblocking claim strategy, so idle workers wait on a row already reserved by another worker even when other jobs are available.",
  consequences: "Worker throughput collapses under contention, backlog latency grows and scaling the worker count may add waits rather than useful work.",
  detection: "Inspect queue selection and update transaction boundaries, ordering, row-lock waits and jobs/second under parallel workers. Determine whether strict FIFO or job dependencies intentionally require serialization and whether a managed queue already implements safe claiming.",
  remediation: "For work that may be processed out of strict order, claim one eligible row atomically with FOR UPDATE SKIP LOCKED plus UPDATE ... RETURNING in the same transaction. Add a lease/recovery mechanism for crashed workers, test uniqueness of claims and backlog progress under concurrency.",
  exceptions: "Strict FIFO semantics, a single worker, or existing advisory/queue leases can require different coordination. SKIP LOCKED is not appropriate when skipped jobs must always block later work.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/lock-skip-locked.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
