import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "untrusted-input-interpolated-into-raw-sql",
  "name": "Untrusted Input Interpolated Into Raw SQL",
  "summary": "Raw SQL query text or identifier fragments are assembled from request-controlled data without binding values or validating dynamic identifiers.",
  "category": "SEC",
  "areas": [
    "backend",
    "database"
  ],
  "problem": "Using string concatenation, interpolated query strings, Prisma.raw, or unsafe raw-query functions with user-controlled SQL fragments can change the SQL grammar rather than supply a value. Even a parameterized query remains unsafe when an untrusted table, column, sort expression or WHERE fragment is inserted as raw SQL.",
  "consequences": "An attacker may alter query predicates, access data outside the intended scope, modify records or execute database-specific statements, subject to the database permissions and API path. This is not implied by the presence of a raw API alone.",
  "detection": "Search for $queryRawUnsafe, $executeRawUnsafe, Prisma.raw, manually assembled SQL strings and dynamic identifier helpers. Trace each dynamic fragment back to request parameters, headers, messages or other untrusted data; verify whether values are bound and identifiers constrained to an explicit whitelist. Attempt representative quote/operator payloads in a safe test environment without touching live data.",
  "remediation": "Prefer Prisma model queries or parameterized tagged templates/Prisma.sql for values. For unavoidable dynamic identifiers, select from a fixed server-owned allowlist with proper dialect quoting; never treat parameter binding as an identifier-escaping mechanism. Add negative input tests and verify least-privilege DB permissions and unchanged query results.",
  "exceptions": "A raw query with trusted, fixed SQL and separately bound values is valid. Dynamic identifiers chosen only from a verified constant allowlist are not automatically injection flaws; investigate actual taint and SQL grammar construction.",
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
    "prisma-client-api/references/raw-queries.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
