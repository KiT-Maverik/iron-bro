import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "bulk-ingest-performs-one-transaction-per-row",
  name: "Bulk Data Ingestion Issues One Database Round Trip Per Row",
  summary: "A large import or routine bulk-write path writes each row with an independent INSERT transaction and network round trip even though rows could be sent in bounded batches.",
  source: "ai",
  category: "PRF",
  areas: ["database","data-pipelines","backend"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "A large import or routine bulk-write path writes each row with an independent INSERT transaction and network round trip even though rows could be sent in bounded batches. Per-call overhead dominates a repeatable bulk workload.",
  consequences: "Import time, network traffic and database transaction overhead grow with record count, potentially exhausting worker concurrency or delaying downstream data availability.",
  detection: "Trace the ingestion loop, client batching support, transactional guarantees, trigger behavior and row-volume distribution. Measure per-row vs multi-row insert/COPY on a representative subset, including validation failures and memory usage.",
  remediation: "Use parameterized multi-row INSERT batches or COPY for compatible large loads, with bounded batch sizes and explicit partial-failure/retry semantics. Verify row counts, uniqueness, trigger effects and error recovery on realistic imports.",
  exceptions: "Interactive single-row writes are not a bulk ingest defect. Sequential writes may be required for ordering, per-row external side effects or complex validation; batch sizes must respect parameter/message limits.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/data-batch-inserts.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
