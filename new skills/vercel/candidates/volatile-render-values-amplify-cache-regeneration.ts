import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "volatile-render-values-amplify-cache-regeneration",
  "name": "Volatile Render Values Amplify Cache Regeneration",
  "summary": "A cached Next.js rendering path embeds changing timestamps or randomness into output even when the underlying content is unchanged, triggering unnecessary regeneration writes.",
  "source": "ai",
  "category": "EFC",
  "areas": [
    "backend",
    "frontend"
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
  "problem": "Within a use-cache/ISR rendering setup, unstable output values such as current time can make every revalidation produce a different representation. High regeneration frequency can increase writes without meaningful user-visible updates.",
  "consequences": "ISR/cache writes and function work may grow disproportionately to reads and changed content; eliminating freshness information incorrectly can mislead users.",
  "detection": "Confirm the installed Next.js cache semantics and find Date.now, new Date or random values in actual cached output paths, not unrelated comments or client effects. Correlate route-specific ISR writes/read ratios and inspect whether the time is business-significant.",
  "recommendations": "Move presentation-only live clocks to client-side rendering, or use a stable content revision/build-time timestamp where appropriate; adjust cache lifetime and verify content freshness and write rate.",
  "exceptions": "The timestamp is an intended data value or cache key, regeneration is necessary for freshness, or writes are already low and correctly bounded.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/use-cache-date-stamp-isr-write-amplifier.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
