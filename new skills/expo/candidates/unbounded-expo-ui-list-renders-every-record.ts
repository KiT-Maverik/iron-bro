import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "unbounded-expo-ui-list-renders-every-record",
  "name": "Unbounded Expo UI List Renders Every Record",
  "summary": "A variable-length feed or search catalog uses @expo/ui List and eagerly creates every native row instead of virtualizing long content.",
  "source": "ai",
  "category": "PRF",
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
  "tools": [
    "expo-ui"
  ],
  "agentEnvironments": [],
  "problem": "The grouped native List abstraction is designed for small fixed sections, not datasets of unknown size. Every ListItem becomes a live node and incurs JS/native creation overhead; scrolling performance declines as record counts grow.",
  "consequences": "Large or rapidly growing datasets can increase mount time and memory use, cause scroll stutter or make low-end devices unresponsive.",
  "detection": "Find @expo/ui List usage and identify whether input length is fixed or can grow with server data, search results or pagination. Measure render/memory/scroll behavior with representative large data on a release device. A short settings menu is not a problem even if it uses List.",
  "remediation": "Use FlatList or FlashList with stable item keys, appropriate item components and incremental data loading for unbounded collections; retain @expo/ui List for small native grouped settings. Verify correctness and smooth scrolling with realistic worst-case content.",
  "exceptions": "Small bounded grouped menus or intentionally short detail panels are the intended use of @expo/ui List; do not replace them solely because FlatList exists.",
  "supportingPublications": [
    "expo-skill-ui"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-ui/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-ui/references/universal.md"
  ]
} as const;

export default candidate;
