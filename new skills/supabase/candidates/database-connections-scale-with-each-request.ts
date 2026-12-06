import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "database-connections-scale-with-each-request",
  "name": "Request-Scoped Database Clients Exhaust Connection Capacity",
  "summary": "High request concurrency repeatedly constructs database clients or independent pools whose aggregate sessions exceed safe database capacity, causing connection and memory pressure.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "infrastructure",
    "database"
  ],
  "architectureStyles": [],
  "languages": [
    "sql",
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "postgresql",
    "prisma"
  ],
  "agentEnvironments": [],
  "problem": "Application instances, jobs or serverless requests open independent database sessions without a bounded/shared pool, or configure per-instance pools whose aggregate maximum exceeds sustainable Postgres connection capacity. Connection creation and session memory dominate under concurrency. PrismaClient and driver adapter instances constructed per request can multiply connection pools and listeners in a long-lived service even when each query is valid.",
  "consequences": "Connection slots and memory become exhausted, producing refused connections, queueing, timeouts or unstable database responsiveness during bursts.",
  "detection": "Inventory all connection origins, deployment replica/function concurrency, pool settings, database max_connections and reserved headroom. Inspect pg_stat_activity by application/state and load-test with realistic concurrency while measuring wait time and memory, not only counting users. In Prisma handlers and development hot-reload paths, locate repeated new PrismaClient and adapter construction, missing $disconnect ownership, and pool counts that rise with requests.",
  "exceptions": "A single long-lived backend with a small healthy pool or an infrequently used administrative connection may be sufficient. Session pooling can be necessary for session state that transaction pooling cannot preserve.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices",
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null,
  "recommendations": "Choose a pooler and pooling mode compatible with application session behavior, bound per-instance pool sizes against aggregate demand and reserve administrative capacity. Verify peak load, queueing, transaction latency and prepared-statement behavior; avoid changing database max_connections based on a simplistic formula. In persistent Prisma runtimes, reuse a correctly scoped client and driver adapter; in short-lived runtimes verify bounded pooling and lifecycle cleanup."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/conn-limits.md","skills/supabase-postgres-best-practices/references/conn-pooling.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
