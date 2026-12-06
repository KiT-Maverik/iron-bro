import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "random-primary-keys-degrade-write-heavy-index-locality",
  "name": "Random Primary Keys Cause Measurable Write-Path Index Fragmentation",
  "summary": "Random primary keys fragment the B-tree of a heavily inserted table enough to produce measurable write-path overhead.",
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
  "problem": "A very large, insert-heavy table uses uniformly random primary keys whose B-tree insertion pattern leads to measured page splits, poor cache locality or write amplification. UUIDv4 is not itself a defect; the signal requires an observed bottleneck tied to key distribution.",
  "consequences": "The primary-key index can grow less efficiently and consume more buffer/cache and write I/O than a workload with time-ordered keys, reducing bulk-ingest throughput.",
  "detection": "Inspect key generation scheme, index size/bloat, fillfactor, insert patterns and write latency under comparable tests. Establish that primary-key locality, not WAL, foreign keys or other indexes, dominates the cost; check distributed ID/unpredictability requirements.",
  "exceptions": "UUIDv4 is valid for distributed ID generation, privacy, and moderate workloads; no rewrite is warranted without measurable impact. IDENTITY columns also have distributed and predictability tradeoffs.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "If justified for new tables, evaluate UUIDv7/time-ordered IDs or database-generated sequential identities with compatible uniqueness/security constraints. For existing tables estimate the cost of changing dependent foreign keys and external contracts; prefer localized index tuning if migration risk outweighs benefits."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/schema-primary-keys.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
