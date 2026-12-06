import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "role-only-row-access-policy",
  "name": "RLS Policy Authorizes an Entire Role Instead of the Intended Owner",
  "summary": "An RLS policy targets an authenticated role without enforcing which tenant or owner may access sensitive rows.",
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
  "problem": "An RLS policy restricts a sensitive table to the authenticated database role but has no effective row ownership or tenant-membership predicate. Authentication proves the client's role, not its entitlement to each row.",
  "consequences": "Any session assigned the role may list or mutate unrelated users' rows through otherwise legitimate API calls, producing broken object-level authorization and cross-tenant disclosure.",
  "detection": "Read the effective policy set, including combined permissive and restrictive policies, for each command and role. Inspect ownership and team membership relationships, test cross-tenant SELECT/UPDATE/DELETE with two test identities, and distinguish public shared tables from private entities.",
  "exceptions": "Role-wide access can be intentional for shared reference data or a back-office role. An authenticated-only policy is not necessarily faulty if additional effective restrictive policies or API isolation enforce the intended boundary.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Constrain USING and relevant WITH CHECK conditions to server-verified identity or membership; use indexed join/membership keys where necessary. Retest allowed ownership, forbidden cross-tenant requests and service workflows under the actual database roles."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
