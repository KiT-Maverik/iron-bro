import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "expo-module-renaming-breaks-autolinking",
  "name": "Expo Module Renaming Breaks Autolinking",
  "summary": "A native Expo module is renamed during a Swift API migration without updating the configured autolinking class list.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "mobile",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [
    "swift",
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "expo-modules-cli"
  ],
  "agentEnvironments": [],
  "problem": "An expo-module.config.json apple.modules list, when present, enumerates Swift class names the build should load. Changing a class name but leaving the old entry causes the class to be omitted from native registration, regardless of whether the macro conversion compiled successfully.",
  "consequences": "JavaScript imports may resolve while the native module is unavailable at runtime, breaking affected features or causing startup failures.",
  "detection": "Compare old and new Swift class names with expo-module.config.json apple.modules, including an explicit empty list. Inspect generated/autolinking discovery and invoke each exposed module from a native test app. Do not flag projects that rely on verified automatic scanning without an explicit list.",
  "remediation": "Preserve class names where feasible, or update the autolinking configuration and any corresponding references in the same change. Rebuild the native consumer, verify module discovery and exercise its exported JS methods rather than relying solely on macro expansion.",
  "exceptions": "Pure JS refactors and verified projects with no explicit class list may not have this failure. Other registration approaches are acceptable when tested on the actual Expo SDK.",
  "supportingPublications": [
    "expo-skill-migrate"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo-experiments/skills/expo-migrate-module/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo-experiments/skills/expo-migrate-module/references/compatibility.md"
  ]
} as const;

export default candidate;
