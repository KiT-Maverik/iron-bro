import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "exposed-table-without-row-level-security",
  "name": "Data API Table Exposed Without Row-Level Security",
  "summary": "Tenant-specific records may become directly reachable through the Supabase Data API when a granted table in an exposed schema has no effective RLS.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "database",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "supabase"
  ],
  "agentEnvironments": [],
  "problem": "A table holding user- or tenant-specific records is accessible to Data API roles in an exposed schema while row-level security is disabled. Schema exposure and table GRANTs are distinct from row isolation: a request can reach the table even if application endpoints usually filter it.",
  "consequences": "An authenticated or anonymous caller who can query that API route may retrieve, alter or enumerate other tenants' records, depending on the granted operations. Application-side predicates do not protect against a different direct API request.",
  "detection": "Enumerate exposed schemas, tables and grants for anon/authenticated roles. Check relrowsecurity in pg_class and active policies in pg_policies, then exercise the REST API as two separate test principals with deliberately distinct records; verify the role has actual table access before reporting.",
  "exceptions": "Private schemas unreachable to public API roles, internal-only tables whose permissions are deliberately restricted, and tables designed to expose identical public records may have different controls. Do not infer exposure from schema name alone.",
  "supportingPublications": [
    "supabase-agent-skill-core",
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Enable RLS on genuinely client-accessible tables; create least-privilege SELECT/INSERT/UPDATE/DELETE policies matching ownership or membership and test positive and negative access. Revoke Data API grants or move purely server-side tables to an unexposed schema where appropriate; test migrations against existing queries."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase/SKILL.md","skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/security-rls-basics.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
