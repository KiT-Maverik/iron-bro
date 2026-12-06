import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-usage-retries-generate-new-transaction-ids",
  "name": "Metronome Usage Retries Generate New Transaction Identifiers",
  "category": "CRS",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "summary": "Usage ingestion assigns a different transaction_id on each retry of the same billable event.",
  "problem": "Metronome uses transaction_id to deduplicate usage events. If the ID is generated inside a retry loop instead of fixed when the source event is recorded, a transient network error followed by retry appears as a new independent usage record.",
  "consequences": "Customers can be double-billed after retries, and revenue metrics or customer balances can drift from actual consumption.",
  "detection": "Trace the first durable usage record through queueing, batching, retry and replay to the Metronome ingest request. Compare transaction_id values for one logical event on multiple attempts, including after worker restart. Check that distinct real usage events have distinct identifiers and that event_type actually matches a configured billable metric.",
  "remediation": "Generate or derive an immutable identifier from the source usage record before it enters the retry path; persist it with the record and reuse it for every submission. Use bounded retries with logging and reconciliation, and verify an intentionally duplicated delivery bills only once while two real events remain distinct.",
  "exceptions": "Changing the ID is appropriate only for a genuinely separate billable event. A provider that already guarantees stable source event IDs can use those IDs without adding a new UUID.",
  "architectureStyles": [
    "event-driven"
  ],
  "source": "ai",
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-metronome"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/metronome/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
