import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "nonvirtualized-large-react-native-feed",
  "name": "Large React Native List Eagerly Mounts Every Row",
  "summary": "An unbounded React Native feed or native grouped list eagerly mounts every item instead of virtualizing records near the viewport.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "mobile"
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
  "problem": "Rendering a growing data set through ScrollView with mapped children or through @expo/ui List (a grouped native list intended for small fixed sets, not a virtualizer) mounts offscreen rows eagerly. With large or unknown-length data this increases React/native creation, memory and layout work; the issue is actual nonvirtualized rendering at scale.",
  "consequences": "Feeds may mount slowly, stutter while scrolling or exhaust memory on constrained devices; a correct virtualized alternative may require stable keys and layout handling.",
  "detection": "Inspect ScrollView map loops, @expo/ui List with server-driven rows and other nonvirtualized containers. Establish likely worst-case row count, profile initial mount, memory and scroll on a supported release device, and verify the list is not intentionally short or already virtualized.",
  "recommendations": "For long or growing collections, a virtualized FlatList, FlashList or comparable native list can bound mounted rows. Preserve stable item keys and appropriate headers/sections, and verify scrolling, accessibility and memory on actual devices; retain grouped native List for small settings menus.",
  "exceptions": "Short bounded settings panels, simple fixed layouts or deliberately nonvirtualizable content can legitimately mount every item when realistic performance is acceptable.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills",
    "expo-skill-ui"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/list-performance-virtualize.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
