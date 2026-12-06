import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "platform-specific-expo-ui-import-crashes-shared-screen",
  "name": "Platform-Specific Expo UI Import Crashes a Shared Screen",
  "summary": "A shared React Native screen imports an iOS-only or Android-only Expo UI component and executes that tree on the other platform.",
  "source": "ai",
  "category": "RLB",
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
  "problem": "The @expo/ui/swift-ui and @expo/ui/jetpack-compose entry points expose platform-specific native view managers. They are not interchangeable with the universal @expo/ui API; rendering an unsupported native view can fail at runtime even if TypeScript succeeds.",
  "consequences": "Opening the affected route on the other operating system can crash or fail to render, making a cross-platform feature unavailable.",
  "detection": "Inspect shared .tsx files, route files and imports from @expo/ui/swift-ui or @expo/ui/jetpack-compose. Trace which render paths can execute on iOS, Android and web, and test each actual supported platform. Do not flag .ios.tsx/.android.tsx isolation or platform guards that fully prevent unsupported rendering.",
  "remediation": "Prefer a universal @expo/ui component when it covers the requirement. Otherwise move native-specific trees into component .ios.tsx and .android.tsx files or apply reliable platform guards, keeping the shared route portable. Verify route rendering on every supported platform.",
  "exceptions": "A single-platform app, platform-specific component files or rigorously guarded code has no cross-platform mismatch. A dynamic import alone is insufficient if the unsupported view still renders.",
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
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
