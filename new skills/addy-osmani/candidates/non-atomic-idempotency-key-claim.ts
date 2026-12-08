import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "non-atomic-idempotency-key-claim",
  "name": "Idempotency Key Claimed Non-Atomically",
  "summary": "An API promises retry safety yet checks and reserves an idempotency key in separate operations, allowing concurrent attempts to perform an effect twice.",
  "source": "ai",
  "category": "RLB",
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
  "problem": "A mutating handler first queries whether a key exists and only later inserts it or carries out a charge, job, or resource creation. Two workers can observe absence before either writes. Accepting a header is not enough; the underlying store must atomically choose an owner, and the system must distinguish ongoing, completed, and uncertain effects.",
  "consequences": "Concurrent retries or queue redelivery can cause duplicate payments, repeated notifications, or conflicting created resources. A timeout after an external side effect may be falsely interpreted as proof that no effect happened.",
  "detection": "Trace key origin and storage across the entire retry chain. Look for SELECT/exists followed by INSERT or an effect, missing unique constraints, reused keys with different bodies, and TTL shorter than possible redelivery. Execute two parallel same-key requests and a crash/timeout scenario in a safe environment; inspect number of effects. Check whether an equivalent downstream guarantee already exists.",
  "recommendations": "Atomically reserve a key with a unique index or compare-and-set, persist request fingerprint and lifecycle state, and define pending/unknown outcome recovery. Replay stored results only for the same intent and payload; retain records for the actual retry horizon. Test concurrent same-key requests, changed payloads, and delayed retries.",
  "exceptions": "Pure reads without observable side effects generally do not need this. A proven provider-level idempotency guarantee may make a local claim redundant if the original stable key reaches the provider on every attempt.",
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
