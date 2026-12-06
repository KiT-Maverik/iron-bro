import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unused-branch-blocked-by-eager-async-call",
  "name": "Unused Branch Blocked by Eager Async Call",
  "summary": "A route pays for an expensive asynchronous operation even when an early-return branch never needs its result.",
  "source": "ai",
  "category": "PRF",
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
  "problem": "I/O runs before a cheap condition or validation branch that can exit without that data. On common skipped, cached, denied, or missing-resource branches, the call adds latency and uses capacity for no business effect.",
  "consequences": "Short-circuit requests become unnecessarily slow and generate extra network, database, or vendor API work. Moving a security-relevant check incorrectly can introduce an authorization gap.",
  "detection": "Inspect awaits before returns and branch guards; prove the awaited result is unused on a reachable branch. Capture expected branch frequency and I/O cost, and verify that the call has no required side effects.",
  "remediation": "Evaluate cheap, safe guards first, then start the required I/O only in branches that consume it. Retain authentication, logging and other mandatory side effects in their intended order; compare branch response and invocation counts.",
  "exceptions": "The operation enforces access policy, performs an intentional side effect, warms an explicitly desired shared cache, or is needed for all reachable paths.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/async-defer-await.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
