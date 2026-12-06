import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "mongodb-upgrade-drops-transaction-atomicity",
  "name": "MongoDB ORM Upgrade Drops Multi-Document Transaction Atomicity",
  "summary": "A Prisma MongoDB v6-to-v8 migration rewrites a transaction into independent operations or omits the driver session from some participating writes.",
  "category": "CRS",
  "areas": [
    "backend",
    "database"
  ],
  "problem": "Prisma 8's MongoDB client at the pinned source snapshot does not expose the v6 $transaction method. Multi-document operations must use MongoDB driver sessions; every transactional call must receive the same session on a replica set. Porting only the individual CRUD calls can make code run while losing the original atomicity.",
  "consequences": "If a later write fails, earlier writes may persist and violate cross-document business invariants. Retried workflows can amplify partial updates even if the schema and ordinary query tests appear correct.",
  "detection": "Inventory all v6 $transaction sites and dependent multi-document writes. Follow replacements into the Prisma 8 client and raw Mongo driver; verify startSession/withTransaction, explicit session propagation to every operation and endSession cleanup. Inject a mid-sequence failure against a replica set and compare rollback behavior before and after. Exclude workflows that never required multi-document atomicity.",
  "remediation": "Retain v6 where the needed transaction equivalent is unavailable, or implement the supported MongoDB driver session flow using the same underlying MongoClient, passing the session through every participating call. Cover rollback, retry and session cleanup with integration tests before cutover.",
  "exceptions": "Independent single-document atomic writes, or intentionally eventual-consistent workflows, do not require this fix. This is version- and provider-specific: confirm the installed MongoDB client API rather than generalizing the pinned snapshot to future releases.",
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
    "prisma-skill-prisma-mongodb-upgrade"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-mongodb-upgrade/SKILL.md",
    "prisma-mongodb-upgrade/references/client-api-mapping.md",
    "prisma-mongodb-upgrade/references/verify-cutover-checklist.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
