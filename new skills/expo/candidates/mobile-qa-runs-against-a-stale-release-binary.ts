import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "mobile-qa-runs-against-a-stale-release-binary",
  "name": "Mobile QA Runs Against a Stale or Wrong Build Artifact",
  "summary": "Mobile functional verification uses a previously installed static build that does not contain the source change under review.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "mobile",
    "tests"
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
  "problem": "EAS Simulator can run fixed release builds or development builds connected to Metro. A static binary does not reload current JS, and an old installed artifact may look functional while failing to exercise new code. A release binary cannot become a live-edit dev client by reconnecting a bundler.",
  "consequences": "QA may falsely approve changes that were never executed, miss regressions or file incorrect bug reports against obsolete behavior.",
  "detection": "Determine whether the test session used a release/static artifact or a development-client build. Compare build identity, fingerprint or source revision against the change under review; confirm dev builds are connected to the intended Metro and installed static builds were rebuilt. Do not report reusing a verified, fingerprint-matching artifact for unchanged code.",
  "remediation": "For iterative tests install a matching dev build and connect the intended Metro; for release QA build/install a fresh or verified matching static artifact. Record the tested build identifier and source revision, repeat the scenario and capture evidence from the correct app.",
  "exceptions": "Intentional regression comparison against older releases is valid when clearly labeled. An artifact whose source fingerprint matches the tested change is not stale merely because it was cached.",
  "supportingPublications": [
    "expo-skill-simulator"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/eas-simulator/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
