import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "deleted-user-access-token-still-authorizes",
  name: "Deleted Account Still Authorizes Requests with an Existing Token",
  summary: "Deleting or disabling an account leaves previously issued JWT access tokens usable at sensitive endpoints that check only signature and expiration.",
  source: "ai",
  category: "SEC",
  areas: ["backend","api"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["supabase"],
  agentEnvironments: [],
  problem: "Account deletion or administrative disabling is treated as sufficient to invalidate previously minted bearer access tokens. Signature verification may still accept an unexpired JWT even though its user record was removed.",
  consequences: "A removed account can continue accessing APIs that only validate the token's signature/expiry until expiration, undermining emergency bans or data-access revocation.",
  detection: "Inspect deletion, sign-out and ban flows plus access-token validation on sensitive endpoints. Mint a test token, delete/disable that test account and retry a protected request before token expiry; check whether server-side session validity is consulted.",
  remediation: "Revoke sessions before or during deletion and use short-lived access tokens. Where immediate exclusion is required, check session_id or account status against a server-side source on protected actions and verify the revoked token is rejected; consider throughput and failure modes.",
  exceptions: "Public data endpoints and systems explicitly accepting a bounded token-expiry delay may not need synchronous revocation checks. Don't claim deletion alone revokes already issued JWTs.",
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
