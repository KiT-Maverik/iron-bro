import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "middleware-intercepts-irrelevant-static-requests",
  "name": "Middleware Intercepts Irrelevant Static Requests",
  "summary": "Broad Next.js middleware matchers invoke edge or proxy logic for high-volume asset and route requests that need none of its behavior.",
  "source": "ai",
  "category": "EFC",
  "areas": [
    "backend",
    "infrastructure"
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
  "problem": "A catch-all matcher runs middleware for images, static assets or public paths that do not need auth, locale routing, rewrites or headers. The extra invocation adds work even when the middleware returns immediately.",
  "consequences": "Unnecessary edge executions and latency can add operational cost and load under traffic. Narrowing the matcher incorrectly can bypass critical security gates.",
  "detection": "Compare deployed middleware invocation counts and top paths with matcher configuration. Identify paths with no required policy, then verify their auth/routing/header behavior before treating them as overhead.",
  "recommendations": "Narrow matchers using explicit path groups or well-tested exclusions, retaining protection on every security-sensitive route. Compare middleware counts and functional behavior on assets, API endpoints and protected routes.",
  "exceptions": "All matched paths legitimately require middleware behavior, or cost/latency is negligible and exclusions would create policy risk.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/middleware-proxy-edge-cost.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
