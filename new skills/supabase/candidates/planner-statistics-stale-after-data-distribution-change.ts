import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "planner-statistics-stale-after-data-distribution-change",
  "name": "Outdated PostgreSQL Planner Statistics Distort Queries After Data Changes",
  "summary": "After large data changes, outdated PostgreSQL statistics misrepresent row distributions and cause costly query plans.",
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
  "problem": "A table has undergone substantial bulk loading or distribution changes, but planner statistics have not been refreshed and estimates no longer resemble actual row counts. The optimizer selects a materially poor plan for important queries.",
  "consequences": "Sudden query regressions and excessive I/O can persist even with otherwise appropriate indexes, particularly after imports, truncation/repopulation or skewed growth.",
  "detection": "Compare EXPLAIN estimated versus actual rows and current workload latency; inspect pg_stat_user_tables last_autoanalyze/last_analyze, modification counters and autovacuum configuration. Confirm missing/stale stats explain the chosen plan before blaming indexes.",
  "exceptions": "Accurate estimates with slow queries indicate another issue, and a table small enough to scan is not a planner problem. Running ANALYZE without verifying estimates may not improve performance.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "ANALYZE affected tables/columns after substantial changes, investigate autovacuum thresholds and consider target statistics for skewed columns. Re-benchmark representative queries and monitor recurring drift; use VACUUM for dead-tuple cleanup where justified, not as a universal plan fix."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/monitor-vacuum-analyze.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
