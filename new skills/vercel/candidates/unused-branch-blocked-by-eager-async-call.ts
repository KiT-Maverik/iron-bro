import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unused-branch-blocked-by-eager-async-call",
  "name": "Unused Branch Blocked by Eager Async Call",
  "summary": "A reachable early-return path performs a remote call whose result and side effects are unnecessary for that branch, delaying the response and consuming capacity.",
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
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "I/O runs before a cheap condition or validation branch that can exit without that data. On common skipped, cached, denied, or missing-resource branches, the call adds latency and uses capacity for no business effect.",
  "consequences": "Short-circuit requests become unnecessarily slow and generate extra network, database, or vendor API work. Moving a security-relevant check incorrectly can introduce an authorization gap.",
  "detection": "In routes or async handlers, trace the control-flow graph from each early return backwards through preceding awaits. Identify the returned branch, then prove the awaited result is unused and the call is not required for audit logging, policy decisions or side effects. Reproduce representative skip/missing-input cases while recording whether the remote call executes.",
  "recommendations": "Evaluate safe synchronous guards before starting branch-specific I/O and defer the call to the branch that consumes it. Maintain required authentication checks, required side effects and consistent error codes. Verify with a spy/instrumentation that skipped requests no longer call the remote dependency and successful paths behave identically.",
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
