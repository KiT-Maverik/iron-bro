import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "dependency-install-hooks-run-with-excess-build-privilege",
  "name": "Dependency Install Hooks Run With Excess Build Privilege",
  "summary": "Third-party package lifecycle hooks run during dependency installation in a build context exposing unnecessary secrets or writable release artifacts.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "dependencies",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [
    "npm",
    "pnpm",
    "yarn"
  ],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Install scripts are executable supplier code, often from direct or transitive packages; unlike a normal package API they run during provisioning with the install process's privileges. A compromised or newly changed dependency can therefore execute before the project test suite. Script presence alone is not proof of compromise.",
  "consequences": "An altered hook can read environment credentials or change release outputs if these are reachable at install time. Risk must be tied to exact lockfile versions, actual hook execution and privileges.",
  "detection": "Inspect lockfile-selected versions, lifecycle scripts, installer flags and CI job environment. Identify newly added or changed scripts, source provenance and build secret access, corroborating advisory/publisher claims with version-specific evidence.",
  "recommendations": "Run dependency installation without release credentials, restrict network/artifact permissions, pin and review package updates and allowlist required scripts. Test the build with nonessential hooks disabled where feasible.",
  "exceptions": "Reviewed native-build hooks in a credential-free isolated environment can be acceptable. Do not classify a package as malicious because it is old or has an install script.",
  "supportingPublications": [
    "trail-of-bits-skill-supply"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
