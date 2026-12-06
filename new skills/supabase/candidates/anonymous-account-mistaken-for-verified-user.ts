import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "anonymous-account-mistaken-for-verified-user",
  "name": "Anonymous Supabase Session Treated as a Verified Account",
  "summary": "An RLS policy or handler treats Supabase's authenticated database role as proof of a full user account, allowing anonymous sign-ins into features reserved for verified users.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "database",
    "backend",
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
  "problem": "A policy or handler checks only the PostgreSQL authenticated role or a deprecated auth.role() expression and treats that as evidence the caller completed a durable sign-in. Supabase anonymous-sign-in users can also carry the authenticated role.",
  "consequences": "Temporary anonymous accounts may gain operations intended for registered or verified users, including access to premium resources or trusted user actions.",
  "detection": "Check whether anonymous sign-ins are enabled; identify security decisions based solely on role name. Authenticate anonymously and with a full account, compare JWT is_anonymous or trusted user status, and exercise sensitive operations against both.",
  "exceptions": "Anonymous users may intentionally access basic account-scoped features. There is no issue if the operation requires only an issued Supabase authenticated-role session regardless of sign-in method.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Enforce the project's actual identity assurance requirement using trusted account state or supported anonymous-status claims with appropriate freshness, alongside per-row authorization. Keep TO authenticated for SQL role targeting but do not mistake it for an identity assurance rule."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
