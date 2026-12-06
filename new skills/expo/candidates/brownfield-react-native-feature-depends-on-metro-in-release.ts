import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "brownfield-react-native-feature-depends-on-metro-in-release",
  "name": "Brownfield React Native Feature Depends on Metro in Release",
  "summary": "An Expo/React Native feature embedded in an existing native app works in development but cannot load after the host is distributed without Metro.",
  "source": "ai",
  "category": "RLB",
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
  "problem": "Brownfield integrations require an appropriate bundled JS runtime and assets in the host's release artifact. A simulator debug run with Metro connected does not prove the feature was packaged into the native app or that native-to-RN navigation and lifecycle work without a dev server.",
  "consequences": "The host can ship a blank or failed embedded screen, broken return navigation or a feature that works only on developer machines.",
  "detection": "Inspect the integrated or isolated packaging strategy, host build scripts and bundled React Native artifacts. Open the feature in a release-configured iOS/Android host with Metro stopped, pass input from native, return a result, dismiss and reopen. Do not report mere use of Metro during development.",
  "remediation": "Build the appropriate release artifact and ensure the host packages and loads the correct JS bundle/assets or versioned RN framework. Wire lifecycle and navigation contracts explicitly, then repeat all checks on the shipped release variant with no development infrastructure.",
  "exceptions": "Development-only embeds designed exclusively for local testing need not run offline. A production host that demonstrably includes a valid self-contained release bundle is outside this finding.",
  "supportingPublications": [
    "expo-skill-brownfield"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-brownfield/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-brownfield/references/comparison.md"
  ]
} as const;

export default candidate;
