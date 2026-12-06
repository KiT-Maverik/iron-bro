import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "eventually-consistent-kv-used-for-immediate-revocation",
  "name": "Eventually Consistent KV Used for Immediate Revocation",
  "summary": "Workers KV is used as the sole decision source for a security state change that must be effective globally and immediately, such as session revocation.",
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
  "problem": "Workers KV reads can remain cached after a write or delete, including negative lookups. A revocation flag, authorization change or one-time-use token stored only in KV cannot guarantee globally immediate visibility. KV is suitable for many cached values when temporary staleness is acceptable; the defect is the mismatch with a documented strict authorization freshness requirement.",
  "consequences": "A revoked session or permission may continue to be accepted from another region until cached state refreshes, or a newly granted authorization may fail unexpectedly. The exposure window depends on caching and the actual request path, not a universal propagation deadline.",
  "detection": "Locate security decisions reading KV and identify how permission changes, revocations and cacheTtl are written and consumed across regions. Document the maximum acceptable consistency delay. Test a changed value from distinct edge locations or a realistic cache simulation, including missing-key caches. Confirm no authoritative check compensates for staleness.",
  "remediation": "Route strict freshness decisions through an authoritative strongly consistent store or coordinating service, or combine KV with a verification mechanism that meets the threat model. Keep KV for tolerated-stale caches. Test revocation immediately after change and during cross-region requests without assuming local read-after-write behavior proves global correctness.",
  "exceptions": "Preferences, noncritical cache state, and authorization/session models with explicitly accepted bounded staleness and compensating expiry checks can legitimately use KV.",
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
    "skills/cloudflare/references/kv/gotchas.md",
    "skills/cloudflare/references/kv/patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
