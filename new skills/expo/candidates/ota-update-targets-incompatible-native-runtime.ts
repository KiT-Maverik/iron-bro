import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "ota-update-targets-incompatible-native-runtime",
  "name": "OTA Update Targets an Incompatible Native Runtime",
  "summary": "An OTA update is allowed to load on an installed mobile binary whose native runtime cannot provide APIs used by the new JavaScript bundle.",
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
  "problem": "EAS Update can deliver JavaScript and assets, but cannot install native modules or change native configuration in an already installed binary. If a project reuses the same runtimeVersion across incompatible native builds, or incorrectly overrides compatibility controls, an update using new native APIs can be offered to an older installation.",
  "consequences": "The incompatible JavaScript bundle may crash or fail when calling absent native APIs, leaving affected installations with a broken screen or startup. A correctly enforced runtime mismatch prevents this failure and is not itself a defect.",
  "detection": "Compare the actual native dependency, config-plugin and SDK changes against the binaries installed in the target channel. Inspect app config runtimeVersion policy, EAS build metadata, update platform and runtime version, and the channel mapping. Check whether the incompatible bundle can actually be selected by an older build; a safely rejected or filtered update is not a confirmed defect. Test on a representative older release binary.",
  "remediation": "Ship a new native binary for changed native capabilities, and enforce a runtimeVersion policy that separates incompatible native implementations (for example, a correctly configured fingerprint policy). Publish only to compatible builds, preserve anti-bricking checks, and test OTA selection and launch across older and new release builds before production rollout.",
  "exceptions": "A JavaScript-only update that uses existing native capabilities is compatible. An update excluded from older builds by a correct runtimeVersion boundary is safe even though those users require a new native release to receive the feature.",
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
