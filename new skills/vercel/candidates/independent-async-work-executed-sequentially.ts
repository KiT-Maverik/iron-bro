import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "independent-async-work-executed-sequentially",
  "name": "Independent Async Work Executed Sequentially",
  "summary": "Independent I/O operations are awaited in series on a latency-sensitive route or render path, extending response time by accumulating waits.",
  "source": "ai",
  "category": "PRF",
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
    "react",
    "nextjs"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A handler, loader, or server component completes one remote request before starting another even though neither consumes the other's result. The effective critical path becomes a sum of network delays instead of the slowest independent operation.",
  "consequences": "Users can see slower initial content or API responses; on billed functions, extra waiting can consume execution duration. Parallelizing too aggressively may instead exhaust a downstream service.",
  "detection": "Trace each await and its data dependencies on an observed slow path. Record which calls could start before their neighbors and compare timings using representative requests or tracing. Check rate limits, transaction ordering, and failure semantics before flagging.",
  "remediation": "Start independent promises together and join them with Promise.all or structured concurrency; preserve sequential order for true dependencies. Bound concurrency when fan-out is large and verify output, error behavior, and before/after critical-path timing.",
  "exceptions": "Sequential ordering is required for dependent reads, transactions, authentication gates, rate limits, shared mutable resources, or intentionally backpressured systems.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/async-parallel.md",
    "skills/react-best-practices/rules/server-parallel-fetching.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
