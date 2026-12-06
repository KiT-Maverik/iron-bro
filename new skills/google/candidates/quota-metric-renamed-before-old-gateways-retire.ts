import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "quota-metric-renamed-before-old-gateways-retire",
  "name": "Quota Metric Renamed Before Older Gateways Retire",
  "summary": "A new API gateway configuration renames or drops a quota metric while an older gateway still charges requests against it.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "api",
    "infrastructure"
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
  "problem": "Google Cloud API Gateway stores quota definitions at the parent API level. Creating a new API configuration replaces the API-wide metric/limit definition immediately, even while previously deployed gateways continue to refer to old metric names.",
  "consequences": "Requests to an older gateway can fail with HTTP 500 Service Control quota errors during rollout, turning an apparently harmless configuration rename into a production outage.",
  "detection": "Compare the metric keys and limits in all API configs serving the same API, including configs on older live gateways. Inspect planned changes to quota keys and logs for `Failed to call Service Control Quota`. Distinguish a changed numeric limit (not necessarily a breaking rename) from removal of a referenced metric.",
  "remediation": "Keep existing metric identifiers stable while deploying new configs. If a rename is necessary, use a staged transition that retains old and new metric definitions until no gateway uses the old one, then remove it. Validate both old and new gateway paths during the rollout and monitor 5xx/quota logs.",
  "exceptions": "Not applicable if no gateways use the old config, there is no configured quota, or an independently verified migration has already retired all references before removal.",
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
    "skills/cloud/api-gateway-backend-security-and-rate-limiting/references/quotas-and-rate-limiting.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
