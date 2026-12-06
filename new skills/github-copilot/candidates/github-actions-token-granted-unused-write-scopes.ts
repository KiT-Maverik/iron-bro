import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "github-actions-token-granted-unused-write-scopes",
  "name": "GitHub Actions Token Granted Unused Write Scopes",
  "summary": "A GitHub Actions build or test job receives write-capable GITHUB_TOKEN permissions it does not need.",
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
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "Workflow-level permissions can be inherited by linters, tests and dependencies that only require read access. The expanded authority increases damage if any step is compromised.",
  "consequences": "Injected code or a malicious dependency may alter repository contents, PRs or releases when write scopes are available.",
  "detection": "Inspect workflow and job permissions together with organization defaults and effective trigger restrictions. Compare scopes to actual API actions. Do not assume absent YAML means broad access without checking inherited settings.",
  "remediation": "Use an empty or read-only default and grant narrow write permissions only to isolated trusted jobs. Prefer short-lived credentials for deployment, and verify required operations under reduced permissions.",
  "exceptions": "Release jobs sometimes require specific write scopes; an already restrictive organization default may be sufficient.",
  "supportingPublications": [
    "awesome-copilot-ci"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/github-actions-hardening/SKILL.md",
    "skills/github-actions-hardening/references/injection.md",
    "skills/github-actions-hardening/references/permissions-and-tokens.md",
    "skills/github-actions-hardening/references/supply-chain.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
