import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "edge-route-imports-node-only-or-heavy-dependencies",
  "name": "Edge Route Imports Node-Only or Heavy Dependencies",
  "summary": "A route configured for an edge runtime imports Node-only APIs or heavyweight SDKs that are incompatible with, or excessive for, that runtime.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "dependencies"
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
  "problem": "Edge execution provides different APIs and resource limits from Node. A transitive module using Node built-ins or native bindings may fail during bundling or at request time even if the route's own code looks platform-neutral.",
  "consequences": "Deployments can fail or requests can error; for edge-compatible but large imports, startup and memory behavior can degrade.",
  "detection": "Check the effective runtime configuration and trace route imports including transitive packages. Inspect build warnings, runtime failures and cold-start metrics, and verify each package's actual edge compatibility.",
  "recommendations": "Move the route or operation to a suitable Node runtime, split runtime-specific code paths, or use documented edge-compatible clients. Run production builds and smoke tests for the target deployment runtime.",
  "exceptions": "The import is server-bundler eliminated, verified edge-compatible, or not reachable from the edge route; size alone without measurable impact is insufficient.",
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
