import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "idle-in-transaction-sessions-retain-locks",
  "name": "Idle-in-Transaction Sessions Hold Locks Beyond Useful Work",
  "summary": "Transactions left idle after useful work retain locks or old snapshots, obstructing concurrent queries and routine PostgreSQL maintenance.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "database",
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
  "problem": "Database sessions remain idle inside open transactions after application work pauses, errors or forgets to commit/rollback. Even without active SQL execution they can retain locks and prevent cleanup of old tuple versions.",
  "consequences": "Other transactions wait, schema maintenance and vacuum suffer, table bloat accumulates and the service may see timeouts during otherwise modest load.",
  "detection": "Inspect pg_stat_activity for long idle in transaction sessions, pg_locks and blocking chains; correlate each client with code paths and transaction boundaries. Establish whether long transactions are intentional and whether any active lock or xmin retention causes measured harm.",
  "exceptions": "Brief idle gaps inside planned multi-step transactions are not automatically defects; indiscriminate timeout reductions may terminate legitimate jobs.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Ensure transaction scope always finishes in finally/error paths, avoid idle waits and configure a justified idle_in_transaction_session_timeout plus driver/pooler protections. Test abort/retry behavior and identify workloads that intentionally need a longer transaction."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/conn-idle-timeout.md","skills/supabase-postgres-best-practices/references/lock-short-transactions.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
