import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "user-editable-jwt-claim-controls-access",
  "name": "User-Editable JWT Metadata Used as an Authorization Claim",
  "summary": "An authorization decision accepts user-editable Supabase profile metadata as an entitlement claim, allowing users to influence their own privileges.",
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
  "problem": "RLS SQL or server authorization checks trust Supabase user metadata, including raw_user_meta_data or auth.jwt() user_metadata, for role, tenant or paid-feature entitlements. The account owner can change these fields through normal profile APIs.",
  "consequences": "A user can potentially grant themselves privileges by modifying profile metadata and refreshing a token; a policy may then accept an attacker-selected tenant or role without administrative approval.",
  "detection": "Search SQL policies and authorization middleware for raw_user_meta_data, user_metadata or JWT JSON paths. Trace each claim's write permissions, reproduce a change with an ordinary user token, refresh the JWT and attempt the protected action.",
  "exceptions": "User metadata is appropriate for preferences and display data that never grant access. A JWT claim backed by trusted server-only data may be suitable subject to freshness and revocation requirements.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Store authoritative entitlements in server-controlled app_metadata or database tables restricted to privileged writers. Have policies compare against those trusted values, and test unauthorized claim modification plus valid administrative changes."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
