import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sql-adapter-reissues-commit-or-rollback",
  "name": "SQL Adapter Reissues Commit or Rollback During Cleanup",
  "summary": "A Prisma SQL driver adapter transaction's commit or rollback hook sends SQL finalization again after Prisma has already executed it through executeRaw.",
  "category": "CRS",
  "areas": [
    "database",
    "backend"
  ],
  "problem": "In the referenced Prisma SQL adapter protocol, Prisma coordinates COMMIT and ROLLBACK as SQL through executeRaw; the Transaction.commit()/rollback() methods are resource-cleanup hooks. Issuing another COMMIT or ROLLBACK in those hooks duplicates the operation and can desynchronize the connection or hide an earlier failure.",
  "consequences": "Unexpected driver errors, mismatched transaction state and missed cleanup can occur when SQL finalization happens twice; if cleanup throws, the connection may remain checked out or be returned in an invalid state.",
  "detection": "Inspect the custom Transaction class and SQL tracing for both executeRaw and commit()/rollback(). Execute success and forced-failure paths, count SQL COMMIT/ROLLBACK commands, check connection release exactly once, and compare behavior against the installed @prisma/driver-adapter-utils contract. Do not apply this rule to other ORM/driver APIs with different hook semantics.",
  "remediation": "Make commit() and rollback() idempotent lifecycle cleanup in this adapter protocol; leave SQL finalization to the coordinator and guard connection release against repeated calls. Add integration tests covering success, failure, duplicate hook calls and pooled connection reuse.",
  "exceptions": "Ordinary transaction APIs where commit() is defined to issue SQL are outside this exact Prisma adapter contract. Do not report based on method names alone; establish the installed interface and who issues finalizing statements.",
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
