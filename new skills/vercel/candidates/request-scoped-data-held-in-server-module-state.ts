import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "request-scoped-data-held-in-server-module-state",
  "name": "Request-Scoped Data Held in Reused Server Module State",
  "summary": "A reused server module or edge isolate stores per-request identity or other private state in shared mutable variables accessible to overlapping requests.",
  "source": "ai",
  "category": "SEC",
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
  "problem": "SSR servers, server-component runtimes and Cloudflare Worker isolates can reuse a module instance across separate requests. If a render or handler assigns the current user, auth token, tenant or request-specific I/O object to a module-level variable, a later overlapping invocation can overwrite or observe it. Immutable configuration or correctly keyed public caches are different.",
  "consequences": "Requests may receive other users' data, use mismatched permissions or fail after reusing another invocation's I/O objects. Sequential local tests can miss this cross-request race.",
  "detection": "Inspect top-level mutable declarations, singleton objects and functions reachable from request handlers or SSR render trees. Trace per-invocation assignments and subsequent reads, then interleave two requests with different tenant markers in the relevant runtime. Confirm that state is isolated; distinguish deliberately shared services and immutable configuration.",
  "recommendations": "Pass sensitive request data through handler-local variables, function arguments or supported request-scoped context, and keep shared module values immutable or explicitly keyed and safe to reuse. Verify isolation with overlapping SSR and Worker requests and runtime reuse.",
  "exceptions": "Immutable global constants, stateless services safe for reuse, and deliberately shared non-sensitive caches are not request-scope leaks. A reconstructible cache may be kept global if its keys and access controls are correct.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices",
    "cloudflare-skill-workers-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/server-no-shared-module-state.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
