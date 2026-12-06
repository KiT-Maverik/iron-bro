import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "expo-modules-migration-blocks-js-thread",
  "name": "Expo Modules Migration Blocks the JavaScript Thread",
  "summary": "A migrated Swift Expo Module performs blocking work on the JavaScript thread after conversion from the legacy asynchronous definition API.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "mobile"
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
  "problem": "In the Expo Modules API 1.0 DSL, AsyncFunction bodies execute off the JS thread. In the experimental 2.0 macro API, a plain async @JS member begins execution on the JS thread until its first suspension. Blindly translating a long synchronous operation into an async method can change scheduling despite preserving the JavaScript function name.",
  "consequences": "Heavy file, cryptographic or native computation before the first await can freeze gestures, animations and user input; the regression may only appear on a physical device under load.",
  "detection": "Compare original AsyncFunction definitions, queue customizations and migrated Swift @JS implementations. Identify blocking operations before the first await, measure JS thread responsiveness during invocation and test with production-like workloads. A fast nonblocking method is not defective merely because it is async.",
  "remediation": "Preserve the original off-thread execution policy using a compatible concurrency option or explicit background dispatch supported by the installed macro/core pair; otherwise retain the 1.0 DSL. Confirm SDK compatibility, compile the module and run JS-visible behavior and responsiveness tests.",
  "exceptions": "Methods deliberately required to execute short main/JS-thread work can remain there. The 2.0 API is evolving; do not assume a macro or option exists without verifying the installed version.",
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
