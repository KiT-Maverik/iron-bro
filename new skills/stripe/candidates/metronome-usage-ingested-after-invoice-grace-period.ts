import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-usage-ingested-after-invoice-grace-period",
  "name": "Metronome Usage Arrives After Invoice Finalization Window",
  "category": "RLB",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "summary": "A metering pipeline can deliver usage after the invoice grace period, but there is no detection or recovery path for events excluded from a finalized bill.",
  "problem": "Metronome finalizes invoice periods after a configured grace interval, commonly 24 hours after billing_period_end_date. Usage arriving later may be stored but cannot be included in the finalized invoice without voiding and regeneration.",
  "consequences": "Real usage can remain unbilled, or finance can discover revenue gaps after issuing invoices; subsequent manual correction can affect customer trust.",
  "detection": "Inspect event timestamps, queue backlog, retry budgets, billing-period boundaries and the configured grace interval. Compare worst-case recovery lag with the actual finalization deadline; test prolonged upstream outages and examine whether late event acceptance is incorrectly treated as successfully billed.",
  "remediation": "Measure delivery lag, alert well before the finalization deadline, and recover queued events within the grace window. Where measured worst-case lag exceeds the window, coordinate a longer grace period with the provider and define a controlled invoice correction/reconciliation procedure. Test events just before and after the deadline.",
  "exceptions": "Delayed usage that is explicitly nonbillable or contractually billed in a subsequent period may be acceptable if the billing rules and actual invoice behavior support that choice.",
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
