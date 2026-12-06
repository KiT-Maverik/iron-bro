import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "compute-deploy-implicitly-targets-production",
  "name": "Prisma Compute Deploy Uses an Unintended Production Target",
  "summary": "A Prisma Compute deployment or service operation relies on default environment targeting when the intended change is only for a preview or test stage.",
  "category": "RLB",
  "areas": [
    "ci-cd",
    "infrastructure"
  ],
  "problem": "In the pinned Prisma Compute workflow, prisma deploy without --stage targets production, and some service/project operations default to production unless a branch is named. Git branch context alone does not prove the platform target for a manual CLI deploy.",
  "consequences": "A test deployment can replace production code or mutate production resources and attached databases. The risk is material when agents or CI assume the checked-out feature branch is sufficient protection.",
  "detection": "Inspect deploy scripts, CI environment variables, manual command logs and platform project links. Determine the intended environment and compare it with the explicit --stage/--branch or chosen project, including default-branch behavior. Verify the actual platform deployment tree rather than inferring from the Git branch.",
  "remediation": "Require an explicit, reviewed target for stage/previews, and make any production deployment a separately authorized path with a known module name/project. Confirm deployment reports and stage service URLs after deploying a non-default branch, with release protections for production. Test the gating logic on a preview first.",
  "exceptions": "An intentional, authorized production release may legitimately omit --stage under this CLI contract. An action that derives stages correctly and verifies its destination is not defective merely because a script itself lacks --stage.",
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
