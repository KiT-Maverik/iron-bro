import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-invoice-sync-runs-concurrently-per-customer",
  "name": "Metronome Invoices Synced Concurrently for One Stripe Customer",
  "category": "RLB",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "summary": "A billing worker can process multiple Metronome invoices for the same Stripe customer at the same time while adding pending invoice line items.",
  "problem": "Stripe's pending line-item state is mutable during invoice construction. Concurrent sync jobs for the same customer can race when associating new line items with invoices, even though invoices for different customers can be processed independently.",
  "consequences": "Line items may be attributed to the wrong invoice, duplicated or missed, leading to incorrect billing totals and hard-to-reproduce reconciliation failures.",
  "detection": "Inspect queue partitioning, concurrency limits, retry scheduling and the sequence that creates Stripe invoice items and finalizes invoices. Correlate logs by Stripe customer ID; run two simultaneous invoice sync jobs for one customer in a sandbox and verify per-invoice line items and totals.",
  "remediation": "Serialize invoice sync work by Stripe customer ID using a durable queue partition, transaction-safe lock or equivalent single-flight mechanism. Keep idempotent invoice/job identifiers and recover safely after worker crashes. Test parallel invoices for one customer and independent customers to confirm correctness without globally serializing billing.",
  "exceptions": "Sequential processing is not needed for unrelated customers or integrations that do not use shared pending invoice items.",
  "source": "ai",
  "architectureStyles": [],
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
