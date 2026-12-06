import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "breaking-api-change-without-consumer-migration",
  "name": "Breaking API Contract Changed Without Consumer Migration",
  "summary": "A provider removes or changes an observable contract while still-supported consumers have no compatible rollout or migration route.",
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
  "problem": "Type, response shape, endpoint, ordering and error-semantics changes can break callers outside the repository. Even internal services can be deployed at different times. Merely labeling a feature deprecated does not migrate consumers.",
  "consequences": "Old clients may fail requests, misinterpret data or silently lose features; a deployment can require emergency rollback even when provider tests pass.",
  "detection": "Compare API schemas and behavior across revisions. Identify released clients, SDKs and external integrations via usage telemetry and ownership records; run older clients against the proposed provider. Check notices, adapters and rollout order. Exclude genuinely atomic internal changes with verified consumers. Also check generated and handwritten client models, serialization naming policies and changed required fields against the real server contract and active call sites.",
  "recommendations": "Prefer additive evolution or versioned/compatibility adapters, publish a migration plan, migrate known consumers and observe usage before removal. Maintain contract tests for old and new clients throughout the transition.",
  "exceptions": "Urgent removal for a critical vulnerability may intentionally break clients, but still needs risk assessment and communication. Private APIs with fully controlled callers may migrate atomically.",
  supportingPublications: [
    "addy-osmani-agent-skill-api-and-interface-design",
    "addy-osmani-agent-skill-deprecation-and-migration",
    "awesome-copilot-api"
],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/api-and-interface-design/SKILL.md",
    "skills/deprecation-and-migration/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
