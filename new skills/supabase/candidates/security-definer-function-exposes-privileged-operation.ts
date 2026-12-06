import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "security-definer-function-exposes-privileged-operation",
  "name": "Caller-Accessible SECURITY DEFINER Function Lacks Authorization Boundaries",
  "summary": "A broadly callable SECURITY DEFINER function executes privileged actions without checking the caller's entitlement to the target resources.",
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
  "problem": "A PostgreSQL SECURITY DEFINER function executes with elevated owner rights but is callable by roles lacking corresponding table privileges, without sufficiently validating the caller and requested target. An exposed schema and default PUBLIC EXECUTE grants can make that path reachable.",
  "consequences": "An unauthenticated or ordinary account may invoke privileged database modifications, read protected records or bypass RLS by supplying another user's identifier.",
  "detection": "List SECURITY DEFINER functions, schema exposure, owner privileges and EXECUTE grants, including inherited PUBLIC rights. Inspect search_path and every authorization branch; exercise the function as anon/authenticated identities against owned and foreign test records.",
  "exceptions": "Controlled definer functions are valid for narrow internal lookups or privileged maintenance when rights, callers and target checks are explicit. A non-exposed, uncallable function should not be flagged as externally exploitable.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Prefer SECURITY INVOKER where privilege escalation is unnecessary. Otherwise place the function in a restricted schema, set a safe search_path, explicitly revoke unneeded EXECUTE grants, validate auth.uid()/membership inside, and test successful intended calls plus forbidden invocations."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
