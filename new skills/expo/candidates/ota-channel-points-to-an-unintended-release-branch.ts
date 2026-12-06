import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "ota-channel-points-to-an-unintended-release-branch",
  "name": "OTA Channel Points to an Unintended Release Branch",
  "summary": "An EAS channel-to-branch mapping or publishing target sends an update to the wrong population of installed apps.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "ci-cd",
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
  "tools": [
    "eas-cli"
  ],
  "agentEnvironments": [],
  "problem": "Installed builds contain a channel, while the server maps that channel to an update branch. Changing channel mapping can redirect every installation using that channel; publishing by assumed Git branch or wrong EAS environment may place an artifact into an unintended stream.",
  "consequences": "Production users might receive unvalidated staging code or the expected release might never reach its intended audience. The blast radius follows the channel mapping, not simply the developer's local branch name.",
  "detection": "Inspect app build channel, EAS project, channel:branch mapping, update group, platform, runtime version, and environment used by the release task. Confirm the active compatible update seen by at least one build from each affected cohort. Do not infer a problem only because branch and channel names differ intentionally.",
  "remediation": "Make publishing and channel remapping explicit, reviewed deployment operations; choose project, channel, environment and platforms deliberately. Promote the tested artifact when supported. Recheck mappings and update adoption after release, and restore the previous mapping if the deployment was misrouted.",
  "exceptions": "Distinct channel and branch names, intentional staged rollouts and authorized remappings are valid if the resulting recipients match the release plan.",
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
