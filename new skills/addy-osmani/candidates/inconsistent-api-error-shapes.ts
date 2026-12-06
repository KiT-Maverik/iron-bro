import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "inconsistent-api-error-shapes",
  "name": "Inconsistent Error Responses Across One API",
  "summary": "Related endpoints use incompatible failure codes or body shapes, so consumers cannot handle comparable errors consistently.",
  "source": "ai",
  "category": "ARC",
  "areas": [
    "api",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "One route returns an HTTP error with an error.code field, another returns a 200 response with success=false, and a third throws an unstructured message for the same validation or authorization class. The defect is an unstable public failure contract, not a preferred naming convention.",
  "consequences": "Clients can retry terminal failures, omit field-level messages, treat a denied operation as success, or require route-specific parsing. Inconsistency also fragments error telemetry and compatibility testing.",
  "detection": "Sample the API schema, middleware and representative route error paths. Exercise bad inputs, missing credentials, conflict, not found and simulated server errors. Compare status codes and machine-readable fields, then inspect actual client handling. Exclude intentionally separate protocols with documented adapters.",
  "recommendations": "Define a typed error envelope and status semantics suited to the existing protocol. Normalize errors at the transport boundary without exposing internals. Migrate existing endpoints compatibly, update consumers and add contract tests for each major class.",
  "exceptions": "GraphQL, REST and streaming protocols may validly differ, as can old versions with documented compatibility requirements. Require a consistent contract within each declared consumer interface.",
  "supportingPublications": [
    "addy-osmani-agent-skill-api-and-interface-design"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/api-and-interface-design/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
