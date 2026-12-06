import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "published-docs-disagree-with-executable-behavior",
  "name": "Published Documentation Disagrees with Executable Behavior",
  "summary": "Current documentation describes commands, configuration or API behavior contradicted by the repository's executable source.",
  "source": "ai",
  "category": "MNT",
  "areas": [
    "documentation",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A README may keep obsolete flags, environment variables or endpoints after implementation changes. A drift issue requires a concrete discrepancy between a published claim and current behavior, not formatting differences.",
  "consequences": "Users can follow impossible setup steps, fail to configure required protections or invoke an obsolete API.",
  "detection": "Identify a specific claim in docs/examples/CLI help and verify it against code, schemas or a safely executed command. Record both sides with file locations. Inspect the canonical generator before editing generated docs. Exclude clearly labeled historical versions.",
  "remediation": "Correct the source-of-truth documentation and examples, regenerate derived pages when applicable and run a documentation smoke test or the documented command. Verify the user-facing workflow now matches code.",
  "exceptions": "Archived, version-specific or explicitly proposed docs need not match current mainline behavior.",
  "supportingPublications": [
    "awesome-copilot-docs"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/docs-sync-audit/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
