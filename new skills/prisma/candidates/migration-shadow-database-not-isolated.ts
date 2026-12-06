import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "migration-shadow-database-not-isolated",
  "name": "Migration Shadow Database Is Not Isolated From the Primary Database",
  "summary": "A custom migration-aware SQL adapter points shadow operations at the application database or fails to isolate and clean up temporary shadow resources.",
  "category": "RLB",
  "areas": [
    "database"
  ],
  "problem": "A SqlMigrationAwareDriverAdapterFactory must connect to a separate disposable shadow database for schema diffing. Reusing the primary connection string, or deriving an unqualified shadow name, can direct migration experiments or cleanup toward real application tables.",
  "consequences": "Migration planning can unintentionally alter or delete production data, collide with concurrent jobs, or leave orphaned resources. The highest risk occurs when development and production credentials are reused.",
  "detection": "Inspect connectToShadowDb, shadow-database URL selection, create/drop privileges, generated names and disposal paths. Trace actual database identifiers in logs during a dry run and simulate connection/setup failure; confirm primary data is untouched and every temporary shadow resource is removed. Do not assume a shadow DB is needed for migration modes that do not use one.",
  "remediation": "Provision a distinct, least-privileged shadow database per execution with collision-resistant identifiers and explicit target checks. Ensure failure-safe cleanup on every exit path, guard against matching the primary database and test against isolated fixtures. Verify no primary schema changes and no leftover shadows.",
  "exceptions": "A managed Prisma workflow may provide its own correctly isolated shadow database, and some migration modes need no shadow database. Only custom factories that promise shadow support are subject to this contract.",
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
