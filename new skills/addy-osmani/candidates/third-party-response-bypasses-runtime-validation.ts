import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "third-party-response-bypasses-runtime-validation",
  "name": "Third-Party Responses Bypass Runtime Validation",
  "summary": "An integration treats external JSON as a trusted domain object without validating shape and critical invariants at runtime.",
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
  "tools": [],
  "agentEnvironments": [],
  "problem": "Compile-time TypeScript types and SDK signatures do not validate remote bytes. Changed fields, nulls, malformed enums or untrusted strings can cross into persistence, permissions or rendering logic.",
  "consequences": "Unexpected values can crash distant consumers, corrupt stored state or affect authorization decisions. Failures become harder to localize when external invariants are assumed deep inside application code.",
  "detection": "Find webhook handlers, API clients, queues and deserializers. Look for casts from unknown, unchecked response.json() and downstream sensitive decisions. Exercise missing fields, wrong enum values and malicious strings at the boundary; examine whether existing validation covers the case.",
  "recommendations": "Validate externally controlled payloads with runtime schemas or explicit boundary checks. Transform only validated data into internal types; handle bad responses as integration failures and add positive, malformed and forward-compatibility tests.",
  "exceptions": "Raw pass-through payloads may not need domain-level validation if not interpreted, though size and type guards still matter. Do not insert redundant checks between already validated internal layers.",
  "supportingPublications": [
    "addy-osmani-agent-skill-api-and-interface-design",
    "addy-osmani-agent-skill-security-and-hardening"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/api-and-interface-design/SKILL.md",
    "skills/security-and-hardening/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
