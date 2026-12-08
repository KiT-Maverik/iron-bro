import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "independent-async-work-executed-sequentially",
  "name": "Independent Async Work Executed Sequentially",
  "summary": "An observable request or render path awaits two or more unrelated asynchronous operations in sequence, creating avoidable critical-path latency.",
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
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A server handler, loader or rendering path waits for one remote I/O call to finish before initiating another that neither uses its result nor depends on its side effects. Sequential waiting accumulates otherwise independent network delays. Mere adjacency of awaits is not evidence unless dependency analysis shows that they could safely overlap.",
  "consequences": "Users can see slower initial content or API responses; on billed functions, extra waiting can consume execution duration. Parallelizing too aggressively may instead exhaust a downstream service.",
  "detection": "Start from a trace or user-facing slow operation; follow each await's inputs, mutations, auth checks and downstream effects to build the dependency graph. Record which operations can start together, representative p50/p95 timings and concurrency limits. Confirm rate limits, transactions and error ordering before marking the path.",
  "recommendations": "Start only independent I/O concurrently with Promise.all or controlled parallel execution, preserving error handling, authorization ordering and any transactional boundaries. On high fan-out, enforce bounded concurrency and backpressure. Add tests for outputs and failure handling; compare critical-path traces with similar load.",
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
