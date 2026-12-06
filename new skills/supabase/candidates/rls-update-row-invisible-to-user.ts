import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "rls-update-row-invisible-to-user",
  name: "RLS-Protected Update Silently Matches No Visible Rows",
  summary: "An UPDATE or DELETE is expected to act on a row, but a relevant SELECT policy is absent or too restrictive, so the caller cannot see the row for the operation even though write policies appear permissive.",
  source: "ai",
  category: "CRS",
  areas: ["database","api"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["supabase"],
  agentEnvironments: [],
  problem: "An UPDATE or DELETE is expected to act on a row, but a relevant SELECT policy is absent or too restrictive, so the caller cannot see the row for the operation even though write policies appear permissive. Supabase clients may observe zero updated records without a permission error.",
  consequences: "State transitions silently fail, UI success messages become false, and retry logic can duplicate work because the caller believes the intended write occurred.",
  detection: "Inspect SELECT and UPDATE policies, role grants, API request filters and row counts. Reproduce with the same JWT/role used in production and RETURNING/select(), then compare the identical operation as an administrative test user.",
  remediation: "Grant/selectively authorize necessary row visibility while preserving ownership checks, or perform narrow server-side operations via an explicitly authorized function. Verify affected row counts and both allowed/denied principal tests; do not broadly open SELECT to make UPDATE work.",
  exceptions: "A zero-row update is correct for absent records, optimistic concurrency conflicts or intentionally hidden rows. Confirm the expected row exists and should be writable before reporting.",
  supportingPublications: ["supabase-agent-skill-core"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
