import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "obsolete-network-response-overwrites-current-screen-data",
  "name": "Obsolete Network Response Overwrites Current Screen Data",
  "summary": "A delayed response from an old route, search query or component lifecycle overwrites data for the user's current context.",
  "source": "ai",
  "category": "CRS",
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
  "problem": "Manual fetch effects can outlive a route change or query parameter update. Without aborting or version-guarding requests, a slower earlier response may call setState after a newer request completes, making the screen display results for the wrong identifier or filter.",
  "consequences": "Users can act on stale records, see inconsistent selections or be misled about which result belongs to the current query; unnecessary requests also waste network and device resources.",
  "detection": "Inspect useEffect fetches and other async screen loaders for lifecycle cleanup, request keys and state updates. Reproduce by quickly changing a route/search query while delaying the older response. Confirm a stale result can replace current data; do not flag clients already isolating results by stable query keys and cancellation.",
  "remediation": "Use AbortController cleanup for manual fetches and ignore aborted responses. For cache libraries, bind queries to the complete current key and honor their cancellation semantics. Check error paths as well as success paths, then repeat the out-of-order response test.",
  "exceptions": "Fire-and-forget telemetry without UI-state writes, or requests whose results are intentionally independent of current navigation, need not be cancelled.",
  "supportingPublications": [
    "expo-skill-fetching"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-data-fetching/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-data-fetching/references/offline-and-cancellation.md"
  ]
} as const;

export default candidate;
