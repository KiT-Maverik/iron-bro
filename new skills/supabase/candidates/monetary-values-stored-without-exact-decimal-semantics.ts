import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "monetary-values-stored-without-exact-decimal-semantics",
  "name": "Monetary Values Stored Without Exact Decimal Semantics",
  "summary": "Persisted monetary amounts use floating-point or unconstrained text representations that cannot reliably enforce the exact units and rounding rules required by financial calculations.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "database",
    "backend"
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
  "problem": "A PostgreSQL schema stores monetary amounts as approximate binary floating-point numbers, or as arbitrary text without parsing and validation, while the application expects exact cents, ledger reconciliation or contractual rounding. Binary fractions such as 0.1 are not exactly representable in float; text can bypass numeric constraints. This is a domain correctness issue only when the data must support exact arithmetic, not simply because a column uses float.",
  "consequences": "Accumulated rounding discrepancies or malformed values may create incorrect invoices, balances, comparisons and reconciliation failures. Errors can propagate into downstream exports or payment decisions if exact values are assumed.",
  "detection": "Identify columns carrying currency, fees, totals or balances and trace their PostgreSQL types, application parsers and arithmetic. Read business requirements for currency precision, rounding and maximum range; test values such as 0.1 + 0.2, repeated additions and cross-service serialization. Check existing validation and compare persisted totals against a trusted decimal/minor-unit calculation.",
  "exceptions": "Floating point is suitable for approximate measurements, statistics and simulations. Decimal strings can be legitimate interchange format if validated into an exact internal representation. A currency price shown as static text without arithmetic may not require schema changes.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Use bounded NUMERIC with explicit precision/rounding or integer minor units appropriate to currency semantics, and validate amounts at input boundaries. Plan a migration including rounding policy, auditing of historic stored values and backfill verification. Compare arithmetic invariants, sum-of-parts checks and application compatibility before and after deployment."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md", "skills/supabase-postgres-best-practices/references/schema-data-types.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
