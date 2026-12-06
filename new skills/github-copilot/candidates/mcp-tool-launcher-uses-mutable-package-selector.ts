import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "mcp-tool-launcher-uses-mutable-package-selector",
  "name": "MCP Tool Launcher Uses a Mutable Package Selector",
  "summary": "An MCP tool launcher resolves a moving package version rather than an artifact that was reviewed.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "mcp",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [
    "github-copilot"
  ],
  "problem": "Configurations using package runners with bare names, latest tags or ranges can fetch different MCP code without a repository change. A noninteractive install flag alone is not the vulnerability.",
  "consequences": "Compromised or unexpectedly changed tool code may run with the agent's credentials and access rights.",
  "detection": "Read MCP launcher commands and resolve package selectors and effective deployment lockfiles without executing them. Determine whether the configured command actually fetches mutable code. Verify the exact version/digest that a production launch will use; do not report fixed binaries as vulnerable.",
  "remediation": "Pin an exact reviewed version or immutable image digest, use trusted registries and treat upgrades as reviewable changes. Verify in isolation that the resolver selects the intended artifact and detects altered dependencies.",
  "exceptions": "Locally controlled executables, verified lockfile installs or immutable images can be safe even if their display name is unversioned. Do not invent a supposedly safe version.",
  "supportingPublications": [
    "awesome-copilot-mcp",
    "awesome-copilot-supply"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/mcp-security-audit/SKILL.md",
    "skills/agent-supply-chain/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
