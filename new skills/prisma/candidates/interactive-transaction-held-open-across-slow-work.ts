import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "interactive-transaction-held-open-across-slow-work",
  "name": "Interactive Transaction Held Open Across Slow Non-Database Work",
  "summary": "A database transaction waits on network calls, user interactions, long computations or unbounded work while retaining its transactional connection and locks.",
  "category": "PRF",
  "areas": [
    "backend",
    "database"
  ],
  "problem": "Interactive transactions keep a database connection and may retain locks until completion. When unrelated external work runs inside the callback, its latency extends transaction lifetime and increases exposure to timeout or connection-pool pressure.",
  "consequences": "Under concurrent traffic, lock contention and exhausted pool slots can increase latency, trigger timeouts, and cause failed or retried requests. The risk is workload-dependent: a short, bounded transaction does not create this problem merely by being interactive.",
  "detection": "Inspect $transaction(async tx => ...) callbacks and their callee graphs for HTTP requests, sleeps, queue calls, large loops or expensive computation. Correlate transaction duration, pool wait and lock-wait metrics under realistic load; check maxWait, timeout and database isolation. Distinguish genuinely short DB-only transactions and operations that must happen atomically.",
  "remediation": "Move fetching, validation and pure computation before the transaction where consistency permits. Limit the callback to the minimum dependent database steps, choose appropriate timeouts/isolation, and handle retryable conflicts. Verify with load tests that transaction hold time, wait time and error rates decrease without violating consistency.",
  "exceptions": "Some data reads and calculations must be performed under a transaction's isolation guarantees. Do not move them out merely to satisfy a stylistic rule; validate invariants and choose the shortest correct scope.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-client-api/SKILL.md",
    "prisma-client-api/references/transactions.md",
    "prisma-client-api/references/constructor.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
