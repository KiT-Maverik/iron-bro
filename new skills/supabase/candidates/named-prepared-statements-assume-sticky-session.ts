import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "named-prepared-statements-assume-sticky-session",
  "name": "Named Prepared Statements Assume a Sticky Connection Under Transaction Pooling",
  "summary": "A driver assumes named prepared statements persist across transactions even though the configured pooler may switch backend sessions without preserving them.",
  "source": "ai",
  "category": "CRS",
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
  "problem": "A driver or application creates named server-side prepared statements and expects them to survive across transactions, while a transaction-mode pooler may route subsequent transactions to different backend sessions. Compatibility depends on pooler version/configuration and driver protocol.",
  "consequences": "Production requests intermittently fail with prepared-statement missing/duplicate-name errors or unexpected execution behavior after scaling and connection reuse.",
  "detection": "Inspect PgBouncer/Supavisor or other pooler mode and version, driver preparation settings, and errors during concurrent sequential transactions. Confirm the actual protocol and whether pooler support such as max_prepared_statements transparently handles named statements.",
  "exceptions": "Modern poolers may track protocol-level prepared statements in transaction mode, and drivers may use unnamed statements already. Never assume any use of prepared SQL is incompatible solely from pooling mode.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Use a supported pooler configuration, unnamed statements or session pooling for workloads that require session-bound state. Test alternating transactions across multiple backends and preserve performance by avoiding unnecessary global preparation disabling."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/conn-prepared-statements.md","skills/supabase-postgres-best-practices/references/conn-pooling.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
