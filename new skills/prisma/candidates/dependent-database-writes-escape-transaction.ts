import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "dependent-database-writes-escape-transaction",
  "name": "Dependent Writes Execute Outside Their Intended Transaction",
  "summary": "A multi-step operation is wrapped in a transaction, but one or more related writes use a different database client or connection and commit independently.",
  "category": "CRS",
  "areas": [
    "backend",
    "database"
  ],
  "problem": "An interactive Prisma transaction supplies a scoped tx client. Calling the outer prisma client, an unrelated raw database connection, or a helper that ignores tx for a related write bypasses the unit of work. A thrown error then rolls back only operations on the scoped transaction.",
  "consequences": "Partial order, payment, inventory or relationship updates can persist after the logical operation fails. Retrying may duplicate side effects or leave states that the business workflow assumed were all-or-nothing.",
  "detection": "Trace an operation with multiple dependent mutations from its entrypoint through helpers and repositories. Identify which client/connection executes each write, and test a controlled failure after an earlier mutation to see whether every dependent change rolls back. Do not flag deliberately independent writes, outbox dispatches or well-defined sagas merely because they are not in one SQL transaction.",
  "remediation": "Pass the transaction-scoped client through participating data-access functions, or use supported nested writes/transaction APIs for the same database. Keep external side effects outside the SQL transaction and coordinate them with an outbox or compensating workflow as needed. Inject failure in integration tests and confirm atomic rollback plus safe retry behavior.",
  "exceptions": "Independent audit events or cross-service actions may have intentionally separate durability guarantees. A documented saga with compensations can be correct; require evidence that the workflow promises atomicity for the affected writes.",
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
    "prisma-client-api/references/raw-queries.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
