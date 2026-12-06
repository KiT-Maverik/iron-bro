import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "production-requests-lack-cross-service-correlation",
  "name": "Production Operations Lose Correlation Across Service Boundaries",
  "summary": "Logs and traces for one request or background operation cannot be tied together across queue, retry or service boundaries.",
  "source": "ai",
  "category": "OBS",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Each subsystem may emit useful local telemetry but discard a request or trace identifier on outbound calls, message delivery or async processing. Reconstructing a single effect then requires timestamp guesswork, especially during retries.",
  "consequences": "An incident responder may not know where an operation failed, whether a payment succeeded or which users were affected, extending recovery and increasing diagnostic cost.",
  "detection": "Follow a transaction across ingress, background worker and dependencies. Examine trace-header propagation, log fields and span links; force a safe failure and attempt to reconstruct the path from actual telemetry. Check identifiers do not mix unrelated users.",
  "recommendations": "Propagate trace context or a stable operation ID through calls and messages, record structured events and spans at relevant boundaries, and avoid logging secrets. Verify a controlled failure produces one reconstructable timeline.",
  "exceptions": "A standalone single-process tool with complete logs may not need distributed tracing. Sampling or privacy limits can be appropriate if alternative incident reconstruction remains viable.",
  "supportingPublications": [
    "addy-osmani-agent-skill-observability-and-instrumentation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/observability-and-instrumentation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
