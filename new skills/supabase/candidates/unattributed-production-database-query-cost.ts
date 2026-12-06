import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unattributed-production-database-query-cost",
  "name": "Database Performance Incident Has No Per-Query Cost Visibility",
  "summary": "Recurring database latency cannot be attributed to costly statement patterns because neither query statistics nor equivalent tracing covers the workload.",
  "source": "ai",
  "category": "OBS",
  "areas": [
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
  "problem": "A production PostgreSQL service suffers recurring latency or resource incidents but has no usable statement-level timing/call-count data or equivalent tracing to identify which query shapes consume time. Optimization is then driven by guesses rather than a measured workload.",
  "consequences": "Engineers may add ineffective indexes, miss a frequent moderate-cost query responsible for aggregate load, or fail to validate whether a mitigation improved the incident.",
  "detection": "Check whether pg_stat_statements or an equivalent application/APM query trace is enabled, accessible and retained long enough to cover incidents. Determine whether slow-query logs provide sufficient information; verify evidence exists for the affected workload and scrub sensitive parameter values.",
  "exceptions": "Low-volume applications with sufficient tracing or systems where query visibility is not needed do not require a specific extension. Observability mechanisms differ across managed providers and may have access restrictions.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Enable an approved query-statistics mechanism with privacy, extension/version and overhead review; collect call counts, aggregate and mean duration plus representative EXPLAIN plans. Establish a repeatable baseline before tuning and verify whether the next incident yields actionable attribution."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/monitor-pg-stat-statements.md","skills/supabase-postgres-best-practices/references/monitor-explain-analyze.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
