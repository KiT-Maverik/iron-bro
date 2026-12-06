import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "external-io-performed-while-holding-db-lock",
  "name": "Slow Non-Database Work Prolongs Database Transaction Locks",
  "summary": "A SQL transaction retains connection and row locks during external I/O or substantial unrelated work, tying concurrency to unpredictable non-database latency.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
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
  "problem": "An application begins a database transaction and locks a hot record, then performs network I/O or long non-database work before commit. The lock lifetime is tied to unpredictable external latency rather than to the minimal atomic database change.",
  "consequences": "Concurrent writers queue behind the transaction, causing cascading timeouts, deadlocks or degraded throughput when an external provider slows down.",
  "detection": "Inspect transaction boundaries around SELECT FOR UPDATE/UPDATE and awaited HTTP calls, timers or job execution. Correlate pg_locks wait times and tracing spans to the external call; verify that the protected invariant would still hold if I/O moved outside. For Prisma interactive $transaction callbacks, inspect awaited calls, sleeps, heavy computations and transaction timeout or maxWait settings. Correlate transaction duration with pool and lock waits.",
  "exceptions": "A brief local computation inside a transaction can be reasonable. Moving I/O outside cannot blindly break transaction safety; design an appropriate state machine if cross-system atomicity is impossible. Bounded calculations required to preserve transactional invariants may be appropriately kept inside the transaction.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices",
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null,
  "recommendations": "Call external services before taking locks where safe; then use short, conditional and idempotent database writes. For multi-step payment workflows, model explicit pending/final states with outbox or compensating operations rather than holding a transaction open; concurrency-test against duplicate or conflicting outcomes."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/lock-short-transactions.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
