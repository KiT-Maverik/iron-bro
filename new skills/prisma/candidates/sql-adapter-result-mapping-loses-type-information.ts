import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sql-adapter-result-mapping-loses-type-information",
  "name": "SQL Adapter Result Mapping Loses Column Type or Numeric Precision",
  "summary": "A custom SQL driver adapter returns row values or column metadata that do not faithfully represent the database's types, order or precision.",
  "category": "CRS",
  "areas": [
    "database",
    "backend"
  ],
  "problem": "Prisma expects SqlResultSet rows, columnNames and columnTypes to align positionally, with explicit mappings for decimals, 64-bit integers, bytes, timestamps, JSON and nullable values. Converting large integers to lossy JavaScript numbers or misaligning the metadata can corrupt values despite a successful SQL query.",
  "consequences": "The application can read incorrect amounts, identifiers or timestamps, reject valid records, or write back corrupted values. Defects often surface only for boundary values or provider-specific column types.",
  "detection": "Inspect queryRaw and executeRaw value/argument conversions, driver row mode, column type mapping, and SQL parameter argTypes in any custom adapter. Compare results with direct-driver fixtures containing values outside JS safe integer range, high-precision decimals, nulls, bytes, dates, arrays, JSON and unknown native types. Do not flag a maintained adapter or a narrow mapping without a reproducing mismatch.",
  "remediation": "Use the correct typed driver bindings and row-array mode, preserve exact column order and representations, and surface unsupported types as explicit adapter errors instead of coercing them silently. Add round-trip integration tests against the actual database and installed adapter-utils version, including edge cases and affected-row counts.",
  "exceptions": "Explicit, documented precision reduction requested by the application's data model may be legitimate when validated before conversion. No issue exists if the adapter's type mappings and round trips preserve every supported contract.",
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
