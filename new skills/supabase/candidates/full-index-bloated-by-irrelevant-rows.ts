import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "full-index-bloated-by-irrelevant-rows",
  "name": "Large Full Index Dominated by Rows Excluded by Every Hot Query",
  "summary": "A large index maintains mostly inactive records even though the important queries always exclude them, imposing avoidable disk and write costs.",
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
  "problem": "A large index contains mostly soft-deleted, inactive or otherwise irrelevant rows while the important workload consistently constrains queries to a small stable subset. Index scans, cache use and write maintenance pay for keys never used by those operations.",
  "consequences": "The excess index footprint may increase storage, memory pressure and insert/update costs without improving the primary query path.",
  "detection": "Inspect frequent WHERE predicates, partial-index eligibility and row distributions; compare index size, query plan and update patterns. Confirm query predicates logically imply the proposed partial-index condition, including parameterization behavior and NULL semantics.",
  "exceptions": "Full indexes are appropriate when other queries require excluded rows, predicates vary dynamically or the filtered subset is not selective. PostgreSQL may not prove a parameterized predicate implies the partial-index filter.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Test a partial index keyed for the real access path and predicate, compare plans and write costs, then replace a redundant full index only after checking other consumers. Keep query conditions compatible and monitor statistics after deployment."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/query-partial-indexes.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
