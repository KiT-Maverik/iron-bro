import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "revoked-permission-remains-in-jwt",
  name: "Revoked Entitlement Remains Usable Through a Stale JWT",
  summary: "A sensitive authorization decision uses application roles or memberships copied into JWT claims, but the system assumes those claims update immediately when server-side permissions change.",
  source: "ai",
  category: "SEC",
  areas: ["backend","api","database"],
  architectureStyles: [],
  languages: ["sql"],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["supabase"],
  agentEnvironments: [],
  problem: "A sensitive authorization decision uses application roles or memberships copied into JWT claims, but the system assumes those claims update immediately when server-side permissions change. An issued access token remains a snapshot until refresh or expiry.",
  consequences: "Former employees, removed tenant members or downgraded accounts may continue accessing privileged operations for the token's remaining lifetime, violating time-sensitive revocation requirements.",
  detection: "Find policies/middleware reading auth.jwt() or app_metadata claims; inspect token TTL and revocation workflow. Issue a token, revoke the underlying entitlement, attempt the operation with that unchanged token, and compare behavior after refreshing.",
  remediation: "For decisions requiring immediate revocation, check authoritative database membership or a revocation/version source at the protected boundary, with measured latency and caching policy. Otherwise choose a defensible token lifetime, force refresh where feasible and document the accepted exposure window.",
  exceptions: "Short-lived tokens and delayed revocation may be acceptable for low-risk actions. This is not an issue when authorization is already resolved against a fresh server-side source at each sensitive operation.",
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
