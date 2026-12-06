import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "compute-deploy-uses-stale-build-output",
  "name": "Prisma Compute Deployment Packages Stale Build Artifacts",
  "summary": "A Prisma Compute deploy command executes without first producing the current application build, so the deployed output may not match the checked-out source.",
  "category": "RLB",
  "areas": [
    "ci-cd",
    "infrastructure"
  ],
  "problem": "The pinned Composer deploy process packages existing build output; it does not itself perform a source build. If a script runs prisma deploy module.ts after a source change without the build step, previously emitted JavaScript or assets can be shipped.",
  "consequences": "A deployment can appear successful while exposing old behavior, missing security fixes or mixing new configuration with stale code. Debugging becomes misleading if the service commit and bundled artifacts diverge.",
  "detection": "Inspect CI and local deploy commands, build outputs, module.ts references and release logs. Trace whether installation, build and tests ran after source updates in the exact artifact workspace being deployed. Verify an intentional source change is visible in the packaged service and returned runtime response.",
  "remediation": "Make the build an explicit prerequisite of deploy, ensure the build uses the intended lockfile and fails the pipeline on error, and package only artifacts produced by that run. Test a clean checkout deployment to a preview stage and compare the deployment report/served version with the commit.",
  "exceptions": "A buildless application that deploys its actual source directly under a supported Composer module may not need a separate build step. A workflow action that already performs the build is sufficient; inspect the effective pipeline.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "prisma",
    "github-actions"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-compute"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-compute/SKILL.md",
    "prisma-compute/references/deploy-cli-and-ci.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
