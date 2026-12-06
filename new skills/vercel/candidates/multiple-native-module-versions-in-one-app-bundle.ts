import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "multiple-native-module-versions-in-one-app-bundle",
  "name": "Multiple Native Module Versions in One App Bundle",
  "summary": "A React Native monorepo resolves incompatible copies or versions of a native-backed dependency into one application's JavaScript/native dependency graph.",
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
  "problem": "Workspace packages can request incompatible versions of a native-backed library while one app packages them together. Duplicate or mismatched JavaScript wrappers and native binary versions can disagree about available APIs or require conflicting peer dependencies. This signal concerns version conflict, not whether the app has omitted a direct native dependency declaration.",
  "consequences": "Clean builds can fail, a native module can be loaded against an incompatible wrapper, or behavior can differ between development and production after dependency resolution changes. Blanket overrides risk introducing new incompatibilities.",
  "detection": "Inspect the app's dependency graph using the workspace package manager, its lockfile, peer-dependency warnings and the native autolinking output. Determine whether two versions actually reach the same native app target, not merely whether different lockfile entries exist. Reproduce failures with clean installs and device builds; identify the exact conflicting modules and version requirements.",
  "recommendations": "Choose a compatible version shared by the packages packaged into the same native app; align peer ranges and apply package-manager resolutions only after checking native binary compatibility. Clean/rebuild iOS and Android artifacts, verify native module loading and run the affected integration or smoke paths.",
  "exceptions": "Versions belong to independently built apps, a duplicate stays outside the native target, or tooling intentionally isolates compatible implementations without runtime conflict.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/monorepo-single-dependency-versions.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
