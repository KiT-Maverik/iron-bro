import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "non-atomic-kv-read-modify-write",
  "name": "Non-Atomic KV Read-Modify-Write",
  "summary": "Concurrent operations update a shared counter, limit or inventory value in Workers KV by reading, modifying and writing it without an authoritative coordination mechanism.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend",
    "database"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "KV does not provide an atomic transaction spanning separate reads and writes to one key; concurrent requests can observe stale values or overwrite each other. A uniqueness check performed with get then put is likewise not an atomic claim. This is a problem when the value must enforce an invariant rather than provide approximate or eventually consistent metrics.",
  "consequences": "Lost updates can corrupt balances or inventory, allow quotas to be exceeded or issue duplicate identifiers. Retrying after conflicts does not create atomicity when multiple writers remain active.",
  "detection": "Follow KV read-modify-write flows and check-then-create guards, including requests arriving in different regions. Identify whether correctness depends on serialized updates, distinct keys or a real backing transaction. Exercise two concurrent writers and compare the final value with the number of acknowledged updates. Verify whether an existing Durable Object or database already serializes the critical step.",
  "remediation": "Move invariant-changing operations to a transaction-capable database or a per-entity Durable Object that serializes the authoritative update, and use KV only as a possibly stale read cache. For quotas use atomic counters or reservations appropriate to the chosen store. Test overlapping writers, retries and failure/recovery boundaries.",
  "exceptions": "Approximate analytics, idempotent last-writer-wins configuration and values whose loss or reordering is explicitly acceptable may not need atomic coordination.",
  "supportingPublications": [
    "cloudflare-skill-cloudflare"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/cloudflare/SKILL.md",
    "skills/cloudflare/references/kv/gotchas.md",
    "skills/cloudflare/references/kv/patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
