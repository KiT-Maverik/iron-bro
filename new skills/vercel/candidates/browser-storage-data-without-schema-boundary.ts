import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "browser-storage-data-without-schema-boundary",
  "name": "Browser Storage Data Without Schema Boundary",
  "summary": "Persistent browser data is trusted as current application state without validation, format versioning, or recovery from storage failures.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A deployed schema change can leave incompatible localStorage payloads from older releases. Parsing or accessing storage can also throw, and storing full server objects needlessly persists fields that the interface does not require.",
  "consequences": "Users may see broken settings, startup failures, or stale inconsistent preferences after upgrades; sensitive fields may be retained longer than intended.",
  "detection": "Find localStorage and sessionStorage reads/writes in startup and preference paths; identify payload producers, consumers, migrations and try/catch boundaries. Test with malformed, old-version, unavailable, and quota-exceeded storage and inspect stored fields.",
  "remediation": "Validate shape at read time, adopt scoped/versioned keys or explicit migrations where formats evolve, and recover to safe defaults on malformed or blocked storage. Persist only necessary nonsecret fields and test upgrades from supported old formats.",
  "exceptions": "A deliberately disposable, trivially typed key is backward compatible and safely guarded; do not require elaborate versioning for every immutable boolean flag.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/client-localstorage-schema.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
