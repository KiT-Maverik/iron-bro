import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "loading-state-is-mistaken-for-empty-results",
  "name": "Loading State Is Mistaken for Empty Results",
  "summary": "A network-backed screen displays 'no results' while its initial request is pending or has failed because it treats unknown data as a successfully loaded empty collection.",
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
  "problem": "A screen may initialize data to [] or coerce undefined query results to [], then render its empty state whenever length is zero. This collapses three distinct conditions—request unresolved, request failed and successful zero-item response—into the same UI outcome. A screen may therefore claim that nothing exists without having received an authoritative empty result.",
  "consequences": "Users can see misleading empty-state instructions or briefly believe records have vanished; on a failed request they may never receive a visible error or retry action and cannot distinguish failure from a true absence of data.",
  "detection": "Inspect initial state, status predicates and ListEmptyComponent conditions for network-backed lists. Throttle an initial fetch, return a successful empty response and simulate HTTP/offline failure. Check whether the empty message appears only after a successful zero-item response. Do not flag a synchronously known empty local collection or a correctly gated empty state.",
  "remediation": "Keep loading, failure and successful empty results distinct in query or component state. Render an initial placeholder while unresolved, a recoverable error with retry on failure, and an empty state only for successful zero-item data. Verify those three paths plus a normal populated response using slow/offline network simulations.",
  "exceptions": "A truly local, synchronously initialized empty list needs no network loading gate. Products that deliberately suppress stale records for confidentiality may do so, but should not misrepresent an unresolved or failed fetch as a successful empty result.",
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
