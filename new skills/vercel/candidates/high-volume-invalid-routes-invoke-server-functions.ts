import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "high-volume-invalid-routes-invoke-server-functions",
  "name": "High-Volume Invalid Routes Invoke Server Functions",
  "summary": "Known high-volume invalid or legacy paths reach expensive dynamic route handlers instead of inexpensive routing or rejection paths.",
  "source": "ai",
  "category": "EFC",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Catch-all and not-found handlers run full application logic for repeated bot requests or obsolete URLs. When traffic is predictable and has no legitimate user value, function invocations and downstream work accumulate.",
  "consequences": "Unnecessary request processing increases function usage, latency and infrastructure spend, potentially displacing capacity for valid users.",
  "detection": "Measure top 404/catch-all paths, bot signatures, request methods and cache results; inspect link sources, rewrites and existing redirects. Verify the path group is actually invalid before proposing blocking or caching.",
  "recommendations": "Repair broken internal links, add safe legacy redirects, or rate-limit/block validated malicious patterns at an appropriate edge layer. Observe false-positive logs and compare request/function counts after rollout.",
  "exceptions": "The route serves legitimate dynamic content, search crawlers need the 404 semantics, or traffic is too small to justify added policy complexity.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/not-found-catchall-request-waste.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
