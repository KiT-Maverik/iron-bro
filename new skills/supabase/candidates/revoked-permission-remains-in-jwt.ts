import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "revoked-permission-remains-in-jwt",
  "name": "Stale JWT Continues to Grant Revoked Account or Role Access",
  "summary": "Sensitive authorization keeps accepting a signed access token after a user account is disabled or deleted, or after privileges encoded in its claims are revoked.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api",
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
    "supabase"
  ],
  "agentEnvironments": [],
  "problem": "A bearer JWT is a signed snapshot, not an automatically live reflection of server-side account status. Applications that authorize directly from claims such as roles, memberships or user ID may continue to permit operations after an administrator revokes a role, removes a tenant member, bans or deletes a user, until the token expires or is explicitly checked against an authoritative state. Behavior depends on whether the server validates account/session state in addition to JWT signature and expiry.",
  "consequences": "Previously privileged users or deleted and banned accounts may continue protected operations for the token's remaining lifetime, violating a system's required revocation window even if refresh tokens have been invalidated.",
  "detection": "Trace JWT issuance, expiry, auth.jwt/app_metadata and auth.uid checks, middleware, session invalidation and account disable/delete flows. Issue a test access token, revoke a trusted entitlement and attempt a sensitive operation before its expiry; repeat for a disabled or deleted test account. Compare with a refreshed token and check whether the protected boundary consults fresh authoritative membership/account/session state.",
  "exceptions": "Systems explicitly accepting bounded stale-token access for low-risk operations may use short token lifetimes and delayed enforcement. Public endpoints or protected operations already checking fresh authoritative state do not exhibit this specific failure.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "For immediate revocation requirements, consider authoritative account/role/session checks or revocation versions on sensitive paths with an explicit cache and outage policy. Choose token lifetimes aligned with the accepted exposure window and revoke refresh sessions, recognizing that token expiry alone is not immediate access-token invalidation. Test entitlement changes, account bans and deletion before expiry."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
