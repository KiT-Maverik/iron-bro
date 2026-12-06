import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "native-dependency-missing-from-app-manifest",
  "name": "React Native App Omits a Required Native Dependency",
  "summary": "A React Native app consumes a shared package that uses a native-backed library, but the native app's dependency/autolinking configuration does not include that native library.",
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
  "problem": "A workspace UI package can import a module requiring platform-specific binaries while the application bundle declares only the shared package. Depending on the package manager and autolinking strategy, the native project may not discover or compile the required module. This is different from installing two incompatible versions of a module.",
  "consequences": "Clean installations and production iOS/Android builds may omit the binary, causing linking failures or runtime 'native module not found' errors even if a developer's hoisted local node_modules previously masked the issue.",
  "detection": "From the native app entry point, trace imports through shared workspace packages to native-backed dependencies. Inspect app package.json, lockfile, Metro resolution and Expo/React Native autolinking output; confirm which package is linked into iOS/Android targets. Reproduce with a clean dependency install and native build, not just a web/Metro type-check.",
  "recommendations": "Declare the native dependency in the application package or configure a documented workspace-aware autolinking mechanism so the native target includes it at a compatible version. Check peer requirements, run clean prebuild/pod/Gradle installation as applicable, and smoke-test the native API on both target platforms.",
  "exceptions": "The build system explicitly links and bundles the native module transitively with verified clean native builds, or the shared package's native-dependent path is never used by this app.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/monorepo-native-deps-in-app.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
