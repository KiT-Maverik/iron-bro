import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "operation-security-override-disables-quota-tracking",
  "name": "Operation Security Override Disables Quota Tracking",
  "summary": "A gateway operation overrides document-level security without preserving the API-key requirement needed for per-consumer quota enforcement.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "api"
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
  "problem": "In OpenAPI, an operation's `security` replaces root `security`, and entries within the security array are alternatives. A route with a JWT-only requirement or one alternative without the key can accept requests that have no consumer-project API key, despite a quota configured elsewhere.",
  "consequences": "Service Control may lack the consumer identity needed to charge a quota, letting a route evade expected rate limits or behave differently from protected siblings.",
  "detection": "Inspect root and operation-level `security`, `components.securitySchemes` or Swagger `securityDefinitions`, each alternative in a security array, and operation-level `x-google-quota`. Test allowed JWT-only and key-plus-JWT requests on a non-production gateway and check quota attribution rather than inferring enforcement from YAML presence.",
  "remediation": "If project quotas are required, include the API-key requirement in every allowed security alternative for that operation while preserving required JWT authentication. Ensure operation-level quota costs and root metrics/limits resolve, validate the spec, then verify calls without the key fail and quota counters increase for keyed calls.",
  "exceptions": "Endpoints deliberately exempt from per-consumer quotas, public operations, or routes limited solely through independent enforceable controls should not be flagged merely for overriding security.",
  "supportingPublications": [
    "google-skills-api-gateway-backend-security-and-rate-limiting",
    "google-skills-api-gateway-openapi-spec-authoring"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md",
    "skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md",
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/references/client-authentication.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
