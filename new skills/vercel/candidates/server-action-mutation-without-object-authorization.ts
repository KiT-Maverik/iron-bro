import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "server-action-mutation-without-object-authorization",
  "name": "Server Action Mutation Without Object Authorization",
  "summary": "A callable Next.js Server Action mutates a protected resource without enforcing the caller's permission for that specific object on the server-side path.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "nextjs"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A rendered page may hide a mutation button or check a role in a layout, but the underlying Server Action can be invoked with independently supplied arguments. Authentication does not imply authorization for arbitrary resource IDs. The action or a guaranteed invoked service layer must check permission for the actual target record before mutation.",
  "consequences": "If untrusted IDs reach a mutation before object-level authorization, one account could change or delete another account's resources, including across tenant boundaries, even when the UI hides the operation.",
  "detection": "Enumerate exposed use-server functions that mutate nonpublic resources. For each, trace the executed call graph to a server-side identity lookup and permission check tied to the target entity or tenant. Use authenticated test identities from different tenants to attempt direct invocation with each other's IDs; check the database for no unauthorized writes and expected denied responses.",
  "recommendations": "Validate and normalize input at the entry point, derive actor identity from the server session, and authorize the exact target within the transaction or guaranteed service path before changing it. Test anonymous and cross-user/tenant requests, ID tampering and authorized happy paths. Keep UI visibility checks for experience only, not as the security boundary.",
  "exceptions": "A deliberately public mutation has no protected resource and has an explicit abuse-control design; otherwise a hidden UI element or page guard is not a sufficient exception.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/server-auth-actions.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
