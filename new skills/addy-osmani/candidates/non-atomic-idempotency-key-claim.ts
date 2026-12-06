import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "non-atomic-idempotency-key-claim",
  "name": "Non-Atomic Check-and-Claim Allows Duplicate Business Operations",
  "summary": "Concurrent mutating requests check a business or idempotency key before atomically reserving it, allowing duplicate records, duplicated effects or rejected concurrent inserts.",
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
  "problem": "A handler can SELECT or test existence of a business-unique record or idempotency key, then INSERT or perform an effect in a separate operation, assuming the first read established exclusivity. Two concurrent requests can both observe absence. A unique constraint may reject one attempt rather than silently duplicate data, but if the application relies on the precheck without conflict handling, it still has a race; idempotent external effects also need downstream intent preservation.",
  "consequences": "Concurrent attempts may create duplicate records, unexpectedly fail one valid operation or repeat payments, jobs or notifications. A unique index can prevent duplicate persisted rows but may not by itself protect an earlier external side effect.",
  "detection": "Trace the claimed key, unique constraints, existence reads, subsequent insert/effect and retry boundary. Run controlled simultaneous same-key operations; inspect persistent records, explicit conflict outcomes and external effects. For generic create-if-absent flows, distinguish an intentional unique-conflict response from a false guarantee of seamless success; for idempotency promises, verify repeated identical requests resolve to the same intended outcome.",
  "recommendations": "Depending on the contract, atomic INSERT ... ON CONFLICT, an appropriate unique constraint or transactional compare-and-claim can enforce a single owner. For retry-safe effects, durable key state, payload fingerprints and reconciliation of uncertain downstream commits may additionally be needed. Validate parallel requests and timeout/retry cases against intended behavior.",
  "exceptions": "A harmless precheck with an intentional database-enforced unique violation may be sufficient when the API contract exposes conflicts. Pure reads, independent creations with no uniqueness requirement or provider-enforced idempotency can be legitimate.",
  "supportingPublications": [
    "addy-osmani-agent-skill-api-and-interface-design",
    "supabase-agent-skill-postgres-best-practices"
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
