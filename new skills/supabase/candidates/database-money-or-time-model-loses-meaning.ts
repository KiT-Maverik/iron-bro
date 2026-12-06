import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "database-money-or-time-model-loses-meaning",
  name: "Database Column Type Silently Loses Monetary or Temporal Meaning",
  summary: "A persisted business value uses a type whose semantics do not meet its domain: currency is stored as floating point or text without enforced decimal rules, or instants are stored as timezone-free timestamps even though multiple timezones are involved..",
  source: "ai",
  category: "CRS",
  areas: ["database","backend"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["postgresql"],
  agentEnvironments: [],
  problem: "A persisted business value uses a type whose semantics do not meet its domain: currency is stored as floating point or text without enforced decimal rules, or instants are stored as timezone-free timestamps even though multiple timezones are involved.",
  consequences: "Rounding/ordering errors can affect invoices or balances; ambiguous local times can cause shifted deadlines, invalid comparisons or daylight-saving anomalies across clients.",
  detection: "Inspect table definitions, data ingestion/conversion code, domain invariants and tests; reproduce boundary cases (decimal arithmetic, timezone offsets, DST transitions). Distinguish absolute instants from local calendar schedules and approximate measurements.",
  remediation: "For exact money use agreed units (minor-unit integers or bounded numeric) and explicit rounding; for instants use timestamptz with clear conversion boundaries. Migrate data using audited backfills and verify historical interpretations before changing column types.",
  exceptions: "Float is appropriate for approximate scientific values, and timestamp without time zone is appropriate for local wall-clock schedules. String fields can be valid external identifiers when operations never treat them as arithmetic.",
  supportingPublications: ["supabase-agent-skill-postgres-best-practices"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/schema-data-types.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
