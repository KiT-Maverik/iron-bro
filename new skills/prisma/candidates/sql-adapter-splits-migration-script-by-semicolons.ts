import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sql-adapter-splits-migration-script-by-semicolons",
  "name": "Migration Script Split at Semicolons Inside SQL Constructs",
  "summary": "A custom database adapter implements multi-statement script execution by naïvely splitting SQL text on every semicolon.",
  "category": "CRS",
  "areas": [
    "database"
  ],
  "problem": "The SqlDriverAdapter.executeScript contract must handle dialect-specific migration scripts. SQL functions, triggers, string literals and procedural blocks can contain semicolons that are not statement delimiters; a plain string split changes the intended program.",
  "consequences": "A migration may fail partway through or execute incomplete statements, leaving the database schema or data inconsistent with the expected version. A simplistic test containing only CREATE TABLE statements can miss the defect.",
  "detection": "Locate executeScript in custom adapters and any command-line migration execution wrappers. Inspect parsing logic for split(';') or equivalent; exercise dialect-valid fixtures containing quoted semicolons, functions, triggers and multiple statements. Distinguish a true multi-statement API from an explicitly single-statement executor that never claims script support.",
  "remediation": "Use the database driver's native script/multi-statement capability or a parser aware of the actual SQL dialect. Preserve statement order and error handling; test full migration scripts and cleanup/rollback behavior on isolated databases.",
  "exceptions": "A strictly single-statement execution API that rejects multi-statement input is outside this signal. A parser that correctly tracks quotes, comments and procedural grammar should not be flagged because it tokenizes on semicolons internally.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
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
