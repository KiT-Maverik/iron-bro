import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "foreign-key-lookup-unindexed-during-parent-deletion",
  "name": "Unindexed Foreign-Key Lookup Slows Parent Deletes and Joins",
  "summary": "Deleting or updating a parent row incurs costly child-table scans when a large, frequently accessed foreign-key relationship lacks a useful referencing-side index.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "database"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "postgresql"
  ],
  "agentEnvironments": [],
  "problem": "A large referencing table has no index with a useful leading key on a foreign-key column regularly used for parent deletes, cascades, joins or updates. PostgreSQL indexes the referenced primary/unique key but does not automatically index the referencing side.",
  "consequences": "Deleting or updating a parent can force repeated scans of the child table to check referential integrity, increasing lock duration and causing latency spikes and contention on hot relationships.",
  "detection": "Inspect pg_constraint/pg_index for real FK column sets and leading index prefixes, not merely whether the column appears anywhere in an index. Identify parent write operations and child cardinality; benchmark the FK check/associated queries using EXPLAIN and representative transactions.",
  "exceptions": "Small child tables, infrequently modified parents and relationships already served by a fitting composite index may not merit a new index. An FK column's presence in a non-leading composite key alone is not sufficient proof of index usability.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Add a suitable leading-column index on the referencing key, preferably reusing an existing composite index and building concurrently when operationally appropriate. Measure delete/update latency and FK integrity afterward; account for extra write and disk cost."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/schema-foreign-key-indexes.md","skills/supabase-postgres-best-practices/references/query-missing-indexes.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
