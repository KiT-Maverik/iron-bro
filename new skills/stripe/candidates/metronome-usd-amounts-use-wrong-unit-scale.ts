import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "metronome-usd-amounts-use-wrong-unit-scale",
  "name": "Metronome USD Billing Values Use Whole-Dollar Units Instead of Cents",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "Rates, credits, commits or thresholds are sent to Metronome in dollars when the configured USD credit type expects cents.",
  "problem": "Metronome's default USD credit type uses cents, so an integer 1000 means ten dollars rather than one thousand dollars. A shared money conversion helper may incorrectly assume all currencies use the same scale, while other configured credit types can use different units.",
  "consequences": "Customers can be over- or undercharged by large factors; credit balances and usage thresholds can be wrong even when the API accepts the values.",
  "detection": "Inspect monetary conversions at every Metronome API boundary for rates, overrides, commits, credits and thresholds. Identify the actual credit type and currency units, then compare intended business values with serialized payloads and resulting draft invoice or balances. Test USD values such as 10.00 and fractional amounts against the documented unit scale.",
  "remediation": "Represent monetary values with explicit currency and unit metadata, convert to the Metronome credit type's expected integer units at the boundary, and use decimal/integer-safe math instead of ambiguous floating-point dollars. Test both USD and any non-USD credit types to prevent a global cents assumption.",
  "exceptions": "Other currencies or custom credit types may deliberately use whole units; do not multiply all values by 100 without examining their configuration.",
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
