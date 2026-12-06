import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "loading-state-is-mistaken-for-empty-results",
  "name": "Loading State Is Mistaken for Empty Results",
  "summary": "A data screen displays a terminal empty state or removes cached content while its first request or background refresh is still unresolved.",
  "source": "ai",
  "category": "UXP",
  "areas": [
    "mobile",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "An empty array, undefined query data, failed fetch and successful zero-item response are different states. Treating them all as 'no results' may briefly show misleading copy on slow networks or replace usable cached content with a spinner when a refresh fails.",
  "consequences": "Users see flicker and contradictory messages, cannot act on existing data during refresh, or are directed to create data that already exists.",
  "detection": "Inspect query/status predicates and list empty-state rendering. Simulate first load, real zero-item success, slow refresh with cached records, offline pause and error. Verify that empty UI appears only after a successful resolution with no items; do not report an intentional skeleton during first load.",
  "remediation": "Model loading, error, empty and content separately, preserve stale content on background refresh when safe, and display a non-blocking retry affordance on refresh failure. Use list empty components for a genuinely resolved empty result, then test all four states.",
  "exceptions": "A product may intentionally hide stale data for privacy or financial correctness; in that case use an explicit loading/error screen rather than representing the state as empty.",
  "supportingPublications": [
    "expo-skill-fetching",
    "expo-skill-design"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-data-fetching/SKILL.md",
    "plugins/expo/skills/expo-design-system/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
