import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "api-key-used-as-end-user-authentication",
  "name": "API Key Used as End-User Authentication",
  "summary": "An API endpoint treats possession of a client-visible project API key as proof of a particular user's identity or permissions.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "api",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "google-cloud-api-gateway"
  ],
  "agentEnvironments": [],
  "problem": "API gateway keys commonly identify a consuming project for metering and quota, not the human or service principal making a request. When handlers derive an account, tenant, or privileged action from a key alone, extraction or sharing of that key can cross the intended authorization boundary.",
  "consequences": "An attacker or another legitimate consumer holding the same exposed key may act as the supposed user, access unrelated records, or perform operations for which they lack authorization. Project-level quotas do not supply user-level isolation.",
  "detection": "Inspect gateway OpenAPI security schemes, per-operation security declarations, backend authorization middleware, and any client bundle that embeds keys. Trace at least one sensitive endpoint from request to user/tenant resolution. Check whether a verified JWT/session or equivalent identity and object-level authorization is required independently of the API key; public data with project-only quotas is not a finding.",
  "remediation": "Require an appropriate identity-bearing credential and verify its signature, issuer, audience, expiry, and application authorization at the correct trust boundary. Retain API keys only where project identification or quotas are needed. Add negative tests for a valid key with absent, invalid, or other-user identity and confirm those calls cannot access protected resources.",
  "exceptions": "An intentionally public API may use an API key solely for quota attribution. Backend-to-backend access can use other authenticated identities; no JWT is required if an equally strong documented mechanism is verified.",
  "supportingPublications": [
    "google-skill-gateway"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
