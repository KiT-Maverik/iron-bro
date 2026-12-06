import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "function-region-misaligned-with-latency-critical-data",
  "name": "Function Region Misaligned With Latency-Critical Data",
  "summary": "Latency-sensitive serverless functions execute far from the data source or dominant users, adding avoidable network travel to each uncached request.",
  "source": "ai",
  "category": "PRF",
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
  "problem": "A pinned region can be chosen for convenience rather than locality to its database or request population. Multiple request-to-database round trips magnify distance effects on TTFB.",
  "consequences": "Some regions may experience excessive latency, and cross-region traffic can increase transfer costs. Blindly moving functions nearer users can make database access worse.",
  "detection": "Inspect function region configuration, data service location and traffic geography; compare route TTFB and internal query timings. Require measured slow paths and check provider limits and region routing before asserting a misconfiguration.",
  "recommendations": "Select a region near the dominant latency-critical data path or redesign cache/read placement based on measurements; consider multi-region only with a compatible data strategy. Test remote and near-user latency and monitor regressions.",
  "exceptions": "The current pin deliberately optimizes data locality, latency is healthy, data-residency rules constrain placement, or multi-region deployments would introduce consistency/egress problems.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/function-region-misconfiguration-ttfb.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
