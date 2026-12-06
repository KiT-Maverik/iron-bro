import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "user-specific-response-served-through-shared-cache",
  "name": "User-Specific Response Served Through Shared Cache",
  "summary": "A route produces personalized or authorization-dependent data while its caching policy permits a shared CDN to reuse one viewer's response for another.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "infrastructure",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Shared caching keyed only by path may ignore user identity, session cookies or authorization-dependent variants. A public s-maxage or surrogate cache applied to private response bodies can cross user boundaries.",
  "consequences": "Other users may receive stale or confidential account, dashboard, tenant or profile data; merely having authentication middleware does not guarantee a shared cache is safe.",
  "detection": "Inspect response Cache-Control/surrogate directives, Vary and CDN behavior on user-specific GET paths. With test accounts, compare cached responses using different cookies and authorization contexts, ensuring requests reach the same cache key.",
  "recommendations": "Use private/no-store policies for per-user responses or design an explicitly partitioned cache with verified identity keys and invalidation. Verify two-user isolation at the deployed CDN and review framework cache defaults.",
  "exceptions": "The response is deliberately public and identical for all viewers, or a shared cache is correctly partitioned and authorization is independently enforced before disclosure.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/cdn-cache-auth-safety.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
