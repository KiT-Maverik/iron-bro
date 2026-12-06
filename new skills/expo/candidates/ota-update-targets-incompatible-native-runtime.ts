import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "ota-update-targets-incompatible-native-runtime",
  "name": "OTA Update Targets an Incompatible Native Runtime",
  "summary": "An over-the-air JavaScript update assumes native modules or configuration that the installed mobile binary does not provide.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "mobile",
    "ci-cd"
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
    "eas-cli"
  ],
  "agentEnvironments": [],
  "problem": "EAS Update ships JS and assets, not native binaries. Changing an SDK, adding a native module, or changing a native config plugin can make a new JS bundle depend on APIs missing from existing installations. If runtime-version boundaries are incorrectly shared or bypassed, incompatible code can be distributed or mistakenly treated as a viable OTA fix.",
  "consequences": "Affected installed apps may fail on startup or encounter unavailable native APIs; conversely a correctly fingerprinted runtime mismatch may silently prevent the update from reaching users, leaving the intended fix unapplied.",
  "detection": "Compare changes since the installed build against native dependencies, app config, config plugins and SDK version. Inspect runtimeVersion policy, platform, EAS build metadata and the candidate update. Use the project's current Expo status/OTA compatibility check and verify an actual release build; a deliberate runtime mismatch that safely blocks delivery is not a crash defect.",
  "remediation": "Produce and distribute a new native build for changes requiring new native capabilities. Preserve a compatibility-safe runtime-version policy and publish OTA bundles only to matching platforms/runtimes. Verify update selection and launch on representative installed builds instead of disabling compatibility safeguards.",
  "exceptions": "JS-only changes supported by the installed native runtime and updates demonstrably blocked from incompatible builds are legitimate. A new build may be intentionally required before rollout.",
  "supportingPublications": [
    "expo-skill-update"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/eas-update/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
