import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "multiple-native-module-versions-in-one-app-bundle",
  "name": "Multiple Native Module Versions in One App Bundle",
  "summary": "A React Native monorepo resolves incompatible or duplicated copies of a native-backed dependency into one application.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "mobile",
    "dependencies"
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
  "problem": "Different workspace packages request different versions of packages such as Reanimated or platform modules; bundling and native autolinking may resolve JS and binary implementations inconsistently.",
  "consequences": "Duplicate code, build failures, native module lookup errors or runtime incompatibilities can result after installs and upgrades. Overriding blindly may violate legitimate peer requirements.",
  "detection": "Inspect manifests, lockfile resolution and native autolinking output for actually installed duplicate versions. Confirm whether the packages are bundled into the same app and whether peer/native compatibility ranges conflict.",
  "remediation": "Align workspace dependencies on a compatible single version, keep native linkage under the app as required by the build system, and apply overrides only after verifying peer constraints. Run clean iOS/Android builds and smoke tests.",
  "exceptions": "Multiple versions are isolated to separate apps or JS-only build targets, or a version split is required and does not cross a native runtime boundary.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/monorepo-single-dependency-versions.md",
    "skills/react-native-skills/rules/monorepo-native-deps-in-app.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
