import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "api-gateway-backend-remains-publicly-accessible",
  "name": "API Gateway Backend Remains Publicly Accessible",
  "summary": "An authenticated gateway fronts a service, but the same protected backend can still be reached directly without enforcing the gateway's access policy.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "api",
    "infrastructure"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "google-cloud-api-gateway",
    "cloud-run"
  ],
  "agentEnvironments": [],
  "problem": "When the origin Cloud Run or function endpoint allows unauthenticated invocation, clients can bypass the gateway's JWT validation, quota, or other controls by calling the origin hostname. Gateway configuration alone does not revoke direct backend access.",
  "consequences": "Unauthorized callers may reach operations assumed to be protected; even if application authorization exists, bypassing gateway quotas can permit abuse or resource exhaustion.",
  "detection": "Locate origin endpoints from gateway backend configuration and deployment manifests. Inspect invoker IAM/public bindings and invoker checks for every production revision/configuration. Compare requests through the gateway with direct unauthenticated calls to the origin using a harmless test endpoint, without changing production state. Check whether the backend itself independently enforces all required controls.",
  "remediation": "Use a dedicated gateway service identity, grant only the required invoker permission, deploy gateway configs that use that identity to every active gateway, then remove public origin invocation and enable origin IAM checks. Verify gateway requests still succeed and direct unauthenticated calls fail. Preserve deployment order to avoid temporary 403s.",
  "exceptions": "Direct access is not itself a defect for an intentionally public service whose sensitive operations enforce their own authentication and authorization. An internal backend protected by another equivalent access boundary need not use this specific gateway identity mechanism.",
  "supportingPublications": [
    "google-skills-api-gateway-backend-security-and-rate-limiting"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/SKILL.md",
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/references/backend-security.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
