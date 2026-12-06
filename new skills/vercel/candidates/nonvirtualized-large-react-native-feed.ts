import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "nonvirtualized-large-react-native-feed",
  "name": "Nonvirtualized Large React Native Feed",
  "summary": "A growing React Native feed renders every row inside a ScrollView rather than mounting only rows near the viewport.",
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
  "problem": "Mapping unbounded or large datasets into ScrollView mounts offscreen components and images eagerly. As results accumulate, initial layout, memory usage and scroll responsiveness degrade.",
  "consequences": "Long feeds can exhibit jank, slow startup, memory pressure or crashes on lower-end devices. Switching to a virtualizer may require addressing item keys, layout measurement and nested scrolling.",
  "detection": "Inspect list rendering and expected row counts, and profile initial mount and scrolling with representative datasets on target devices. Verify the list is not intentionally short/fixed and that virtualization is not already provided upstream.",
  "recommendations": "Use a supported virtualized list such as FlatList, FlashList or LegendList with stable keys and appropriate item sizing; keep non-row surrounding content in headers/footers. Test variable-height rows, accessibility, scrolling and memory.",
  "exceptions": "A fixed handful of simple children, nonrecyclable custom layout, or tiny settings section may not benefit; benchmark before replacing an uncomplicated ScrollView.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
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
