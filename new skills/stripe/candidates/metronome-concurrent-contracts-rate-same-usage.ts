import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-concurrent-contracts-rate-same-usage",
  "name": "Metronome Concurrent Contracts Rate the Same Usage Multiple Times",
  "category": "CRS",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "summary": "A Metronome customer has overlapping contracts but lacks usage_filter constraints to allocate billable usage to the intended contract.",
  "problem": "When multiple contracts are active for one customer, unfiltered usage can be eligible for rating under more than one contract. The filter's group_key and group_values must correspond to the event/metric attributes used to separate workloads or agreements.",
  "consequences": "Identical usage may be charged on multiple invoices or contracts, causing billing disputes and inflated revenue recognition.",
  "detection": "Find customers with concurrent contract periods, inspect each contract's usage_filter, and trace the billable metric's defined group keys or SQL properties to emitted usage events. Compare a representative event against each active contract's filter and inspect rated invoice lines. Do not infer duplication from simultaneous contracts alone; verify actual overlapping eligibility.",
  "remediation": "Design a stable contract-routing attribute in the metering pipeline, configure mutually appropriate usage_filter predicates on contracts, and validate the field exists on all relevant events. Test overlapping contract periods with events that belong to each contract and confirm exactly the intended contract rates each event.",
  "exceptions": "Only one active contract or deliberately disjoint products/usage definitions may make an extra filter unnecessary. Shared commitment designs can intentionally aggregate usage; verify the commercial arrangement before changing allocation.",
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
