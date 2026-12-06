import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sql-adapter-transactions-share-a-connection",
  "name": "SQL Adapter Shares One Connection Across Concurrent Transactions",
  "summary": "A custom Prisma SQL driver adapter does not dedicate a separate connection to each active transaction, allowing overlapping transaction scopes to interleave.",
  "category": "CRS",
  "areas": [
    "database",
    "backend"
  ],
  "problem": "SqlDriverAdapter.startTransaction must acquire a connection and bind the returned Transaction to that same connection. If transactions reuse an adapter-global handle or release a connection before the transaction finishes, queries from different logical transactions may run in the wrong database context.",
  "consequences": "Concurrent requests can commit or roll back another request's changes, leak transaction state, or fail unpredictably under load. Even if sequential tests pass, interleaved transactions can violate isolation guarantees.",
  "detection": "Inspect the custom factory, startTransaction, queryRaw/executeRaw, acquire/release paths and transaction lifecycle. Launch two overlapping transactions, independently write rows, then roll one back; confirm isolation, distinct checked-out connections and exactly-once release on success and failure. Ignore code that uses Prisma's maintained adapter correctly unless evidence identifies a bug in the surrounding lifecycle.",
  "remediation": "Pin a dedicated driver connection for each transaction until completion, route transaction queries through that handle, and release in both commit and failure paths. Keep nested savepoint state on the transaction, not global adapter depth. Test concurrency, forced setup failure and rollback with the exact adapter-utils version.",
  "exceptions": "A single connection is sufficient for an intentionally serialized, non-overlapping adapter if the driver contract and workload explicitly enforce serialization. This signal applies to implementations promising concurrent transactions.",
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
    "prisma-skill-prisma-driver-adapter-implementation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-driver-adapter-implementation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
