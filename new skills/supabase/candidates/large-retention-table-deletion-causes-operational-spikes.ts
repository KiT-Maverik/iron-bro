import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "large-retention-table-deletion-causes-operational-spikes",
  "name": "Large Event Table Retention Uses Expensive Row-by-Row Deletion",
  "summary": "Mass deletion of expired records on a huge time-oriented table causes WAL, vacuum and lock costs that disrupt production traffic.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "database",
    "data-pipelines",
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "postgresql"
  ],
  "agentEnvironments": [],
  "problem": "An extremely large time-oriented table uses recurring massive DELETE operations to expire old data, creating significant WAL, vacuum and lock overhead while most reads constrain by time. The retention operation, not mere table size, is the actual observed problem.",
  "consequences": "Retention jobs can cause storage churn, I/O spikes, long maintenance windows or query regressions as dead tuples accumulate.",
  "detection": "Inspect row counts, retention frequency, DELETE plan/transaction duration, dead-tuple statistics, WAL/storage growth and query time filters. Determine whether range partition boundaries match the required retention precision and other key constraints.",
  "exceptions": "Moderate tables with fast batched deletes, irregular expiry predicates or critical global uniqueness constraints may be better left unpartitioned. Partitioning adds operational complexity and is not a universal optimization.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Consider range partitioning future data with planned partitions and retention by detaching/dropping expired partitions; ensure partition pruning, indexes, uniqueness constraints and recovery procedures work. For existing data, evaluate safer incremental deletes first and benchmark migration risk."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/schema-partitioning.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
