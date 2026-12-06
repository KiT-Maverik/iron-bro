import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sql-adapter-erases-original-driver-errors",
  "name": "SQL Adapter Erases Original Database Error Details",
  "summary": "A custom Prisma driver adapter converts database failures to generic errors without preserving original database code, message and meaningful error category.",
  "category": "OBS",
  "areas": [
    "database",
    "backend"
  ],
  "problem": "When an adapter loses a driver's SQLSTATE/code or message, Prisma cannot reliably classify known violations and its raw-error fallback has no useful context. Replacing unknown exceptions with made-up generic driver errors can also mask programmer defects.",
  "consequences": "Applications may take the wrong retry path, report opaque P2039 failures, or fail to distinguish unique conflicts, connectivity issues and invalid input. Incident triage becomes slower because the underlying database error evidence is lost.",
  "detection": "Inspect catch blocks around queryRaw/executeRaw and the mapping to DriverAdapterError. Trigger known constraint, timeout and connection failures plus an unexpected non-database exception; inspect exposed error kinds and preserved originalCode/originalMessage, while checking that secrets are not logged. Do not flag deliberate public-facing message sanitization if internal diagnostics retain the causes.",
  "remediation": "Map recognized driver errors to their structured types and preserve original database code/message in the adapter representation; pass through unrelated programming errors. Add integration tests for known and unknown driver failures and validate that logs/telemetry record safe diagnostics without leaking credentials.",
  "exceptions": "Boundary layers may intentionally replace raw error text before responding to users; this is acceptable when the adapter still preserves safe internal evidence. Not every error has a native database code.",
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
