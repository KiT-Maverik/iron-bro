import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "release-workflow-runs-unreviewed-code-with-signing-credentials",
  "name": "Release Workflow Runs Unreviewed Code with Signing Credentials",
  "summary": "An automated mobile release job exposes signing or deployment credentials while executing code from an untrusted ref or unreviewed pull request.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "eas-cli",
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "EAS release workflows can execute repository build hooks, package lifecycle scripts and user-defined steps while accessing protected release credentials. Triggering such jobs on arbitrary push or same-repository PR source permits the code being reviewed to run in the privileged release context.",
  "consequences": "A malicious or accidental build script could read protected environment values, modify signed artifacts or submit unintended binaries. A fork-only trigger restriction is insufficient when same-repository branches are unreviewed.",
  "detection": "Inspect workflow YAML in .eas/workflows, trigger refs, environment secret bindings, release account permissions and any prebuild or install scripts. Trace whether unreviewed source can reach credential-bearing steps, including same-repo PRs. Verify branch protections and approval gates; a harmless preview without secrets is not evidence of this defect.",
  "remediation": "Restrict signing and store-submission jobs to protected, reviewed release refs, keep secrets out of untrusted preview jobs and require an explicit deployment gate for production destinations. Use least-privilege credentials and test both trusted and untrusted trigger paths before enabling the workflow.",
  "exceptions": "Read-only CI and preview builds without privileged credentials may intentionally run against PR code. A release workflow that is demonstrably isolated from unreviewed code is not affected.",
  "supportingPublications": [
    "expo-skill-stores",
    "expo-skill-workflows"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/eas-app-stores/SKILL.md",
    "plugins/expo/skills/eas-workflows/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/eas-app-stores/references/workflows.md"
  ]
} as const;

export default candidate;
