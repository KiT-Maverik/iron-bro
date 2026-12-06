import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "rls-policy-repeats-stable-identity-work-per-row",
  "name": "RLS Policy Recomputes Stable Identity Checks for Every Candidate Row",
  "summary": "An RLS-protected query incurs repeated statement-invariant identity evaluations across many rows when safe one-time evaluation is possible.",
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
  "problem": "A high-volume RLS-protected query repeatedly evaluates a statement-stable identity helper such as auth.uid() or an expensive membership lookup per row instead of once per statement where safe. Whether a function is actually reevaluated depends on volatility, plan and PostgreSQL version.",
  "consequences": "The overhead may dominate queries over many rows, making per-user protected reads slower even when data indexes are present.",
  "detection": "Inspect actual policy expressions and the function's volatility/dependencies. Compare EXPLAIN (ANALYZE, BUFFERS) and safe benchmarking before/after initPlan-style wrapping, checking role isolation; distinguish row-dependent expressions that cannot be cached from invariant identity lookups.",
  "exceptions": "Function evaluation may already be optimized; row-specific authorization must remain row-specific. SECURITY DEFINER is not a generic performance fix because it changes privileges and can introduce vulnerabilities.",
  "supportingPublications": [
    "supabase-agent-skill-core",
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "For a true statement-invariant helper, consider a scalar SELECT wrapper to permit statement-level evaluation, and index row ownership/membership keys. Benchmark representative roles and RLS correctness, and avoid refactoring security-sensitive functions without verifying their input dependence."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase/SKILL.md","skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/security-rls-performance.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
