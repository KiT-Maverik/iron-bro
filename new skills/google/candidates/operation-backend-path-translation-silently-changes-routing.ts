import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "operation-backend-path-translation-silently-changes-routing",
  "name": "Operation Backend Path Translation Silently Changes Routing",
  "summary": "A gateway operation-level backend mapping uses a different default path translation than the intended backend route requires.",
  "source": "ai",
  "category": "CRS",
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
  "problem": "On Google Cloud API Gateway, root-level and operation-level backend mappings can have different default path translation. A path parameter expected in the forwarded URI may instead be sent as a query argument, or a base path may disappear after an OpenAPI migration.",
  "consequences": "Downstream handlers may return 404s, hit an unintended route, ignore resource identifiers, or return unexpected records when the gateway path is not forwarded as designed.",
  "detection": "Inspect `x-google-backend` placement, its resolved backend definition and `pathTranslation`, the OpenAPI `servers` base path, and backend router expectations. Compare actual upstream path/query received for representative parameterized operations before and after migration. Do not assume all backends require path appending.",
  "remediation": "Declare the intended translation explicitly on each backend and use the correct root-level API management declarations for OpenAPI 3.x. Keep URL path variables and expected query fields consistent with backend routing; exercise literal and parameterized paths in contract/integration tests.",
  "exceptions": "A constant-address backend that deliberately accepts identifiers as query parameters is valid. Flag only demonstrated disagreement between routing intent and actual translated requests.",
  "supportingPublications": [
    "google-skills-api-gateway-openapi-spec-authoring"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/api-gateway-openapi-spec-authoring/SKILL.md",
    "skills/cloud/api-gateway-openapi-spec-authoring/references/openapi-3-extensions-and-limits.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
