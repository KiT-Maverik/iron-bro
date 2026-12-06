import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "definer-view-bypasses-table-rls",
  "name": "Exposed Database View Bypasses Underlying Row-Level Security",
  "summary": "An API-accessible view may expose tenant data hidden by the base tables' RLS when the view executes under a privileged owner rather than the caller.",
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
  "problem": "A view over tenant-scoped tables is accessible from the API and executes with an owner/definer security context that can bypass the underlying tables' RLS. Policies protecting base tables then do not reliably constrain results returned through the view.",
  "consequences": "Callers may read data belonging to other users via a view even when querying the base tables directly would deny access.",
  "detection": "Enumerate exposed views and ownership, check their security_invoker option and underlying table policies, then query the view and its base tables with two low-privilege identities. Account for the owner role, PostgreSQL version and any additional explicit view predicates.",
  "exceptions": "Intentionally public aggregate or strictly authorized definer views can be legitimate, provided disclosure is bounded and independently tested. Not every view needs security_invoker.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "On PostgreSQL 15+, use a security_invoker view when its semantics match the intended API and verify underlying access grants. On older versions or incompatible designs, revoke client access or keep the view in an unexposed schema; rerun cross-tenant tests."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
