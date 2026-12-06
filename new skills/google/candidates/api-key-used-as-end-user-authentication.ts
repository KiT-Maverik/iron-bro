import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "api-key-used-as-end-user-authentication",
  "name": "Project-Scoped Gateway API Key Used as End-User Identity",
  "summary": "A protected API authorizes a particular user based only on a Google Cloud API Gateway key that identifies the consuming project, not that user's verified identity.",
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
  "problem": "Google Cloud API Gateway API keys identify a consumer Google Cloud project for quotas and usage attribution. They do not authenticate the human or application principal responsible for a request. If a protected endpoint assumes a project key proves user identity, or uses that key as its only authorization input, a client that can retrieve or share the key may act as the supposed user. This is distinct from a deliberately issued per-user secret whose ownership and scope are verified server-side.",
  "consequences": "When access to user-owned resources is granted by a reusable project key alone, another caller with the key may retrieve private records or trigger changes for the wrong account. Even correct per-project quota accounting cannot prevent identity confusion or cross-user access.",
  "detection": "Identify the API key scheme and the Google Cloud consumer-project key's intended role in OpenAPI configuration. Trace at least one endpoint that reads or mutates user-specific data through gateway security settings and backend identity/authorization middleware. Establish how the backend resolves a principal, tenant and object owner. Test an otherwise valid project key with absent or different-user credentials; do not flag an endpoint merely because it accepts a key if separate authenticated identity or verified project-only authorization protects the operation.",
  "remediation": "Keep the Google API key for consumer-project quotas where required, but authenticate end users or calling principals independently using a verified token/session or another sound principal binding. Enforce object-level access rules using that identity, not the project key. Add tests for key-only, expired-token, wrong-user and correct-user requests, and verify quota accounting still works where intended.",
  "exceptions": "Public endpoints may legitimately require only project attribution and quotas. Project-owned resources may use project-scoped authorization if that is the explicit security model and the credential is handled accordingly. A separate service that issues high-entropy, individually scoped API keys and securely maps them to user principals is not this Google API Gateway project-key confusion.",
  "supportingPublications": [
    "google-skills-api-gateway-backend-security-and-rate-limiting"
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
