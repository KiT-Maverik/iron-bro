import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "request-scoped-data-held-in-server-module-state",
  "name": "Request-Scoped Data Held in Server Module State",
  "summary": "Mutable module-level server variables hold per-user or per-request values that concurrent SSR or server-component renders can overwrite.",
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
  "frameworks": [
    "react",
    "nextjs"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Server modules are cached across requests in a runtime process. A render writes a module variable such as currentUser and later another component reads it, assuming it belongs to the same request; overlapping work can replace that value.",
  "consequences": "Concurrent requests can contaminate each other's rendered output or authorization decisions, potentially exposing user-specific data. Single-user local tests can miss the race.",
  "detection": "Search server-only modules and SSR components for reassigned variables outside request functions, then trace whether they store identity, locale, tenant, or other request context. Test concurrent requests with distinct markers and inspect rendered results.",
  "recommendations": "Pass request data through function arguments, React component props, or supported request-scoped context; remove reads from mutable global slots. Test overlapping requests and verify user separation under production-like concurrency.",
  "exceptions": "Immutable configuration, intentionally cross-request singleton services and correctly keyed caches are not request-state leaks; do not move safe constants into component state.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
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
