import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "hyperdrive-cached-query-used-as-fresh-authorization",
  "name": "Hyperdrive Cached Query Used as Fresh Authorization",
  "summary": "An application uses a cache-eligible Hyperdrive database read to authorize access or to confirm a write that must be immediately visible.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "database"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Hyperdrive query caching can return previously cached results, and later database writes do not automatically purge those cached reads. Using such a read for permission revocation, financial limits or read-after-write guarantees can be incorrect unless the specific query is ineligible for caching or the cache is disabled for that decision path.",
  "consequences": "Recently revoked permissions can remain effective, updated records can appear absent and business logic may make decisions using state older than the transaction that just committed.",
  "detection": "Identify SQL reads that drive authorization or require immediate freshness. Check the deployed Hyperdrive configuration, query cache eligibility, driver semantics and whether those reads use a cache-disabled route. Reproduce a write followed by the same read while the cache is warm; verify how long an old value is observable. Do not assume all SQL queries are cached.",
  "remediation": "Route freshness-critical reads through an appropriately cache-disabled Hyperdrive configuration or a database connection with the required consistency. Preserve caching for workloads where staleness is acceptable. Test revocation and read-after-write behavior through the deployed query path.",
  "exceptions": "Read-only analytics, dashboards with explicit stale windows and queries confirmed ineligible for caching are not affected in the same way.",
  "supportingPublications": [
    "cloudflare-skill-cloudflare"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/cloudflare/SKILL.md",
    "skills/cloudflare/references/hyperdrive/gotchas.md",
    "skills/cloudflare/references/hyperdrive/patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
