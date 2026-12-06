import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unnecessary-dynamic-rendering-of-public-page",
  "name": "Unnecessary Dynamic Rendering of Public Page",
  "summary": "A mostly static public Next.js route is forcibly rendered on each request despite having no request-specific dependencies.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend",
    "backend"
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
  "problem": "A route-level dynamic directive or high-level dynamic API access can disable prerendering or effective caching for content whose visible output is identical across requests.",
  "consequences": "Repeated function execution and data fetches can raise costs and worsen response latency under traffic. Removing dynamic behavior incorrectly can cache user-specific content or compromise freshness.",
  "detection": "Inspect installed Next.js version, effective route rendering output, dynamic directives and request APIs; measure cache hits/function invocations. Verify the route truly has no per-user, draft, authorization or freshness dependency.",
  "recommendations": "Remove unnecessary forcing directives or isolate dynamic leaves, then use supported revalidation/static caching where safe. Validate personalized routes remain dynamic and measure hit rate, freshness and function work.",
  "exceptions": "Live/personalized responses, authenticated dashboards, mutable request headers or compliance requirements legitimately require per-request rendering.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/scanner-patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
