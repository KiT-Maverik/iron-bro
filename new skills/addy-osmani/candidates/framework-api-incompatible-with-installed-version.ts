import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "framework-api-incompatible-with-installed-version",
  "name": "Framework API Used Outside the Installed Version Contract",
  "summary": "Code relies on a method, import or configuration behavior that the project's resolved framework/library version does not actually support.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "frontend",
    "backend",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "AI-generated snippets may target current online docs while a repository pins an older major release, or copied usage may follow an obsolete API. Type checking may not catch every runtime-only signature or environment entrypoint.",
  "consequences": "A deployed path may throw, silently return wrong data or break on a different runtime even when common development paths pass.",
  "detection": "Read lockfiles and manifests for actual installed versions. Check suspect API signatures against official version-specific docs and release notes, then exercise the affected runtime path. Distinguish genuine incompatibility from mere preference for newer syntax.",
  "recommendations": "Adapt calls and configuration to the installed contract or explicitly upgrade the dependency with migration tests. Add a targeted execution test and record the authoritative versioned source behind the fix.",
  "exceptions": "Polyfills and compatibility layers may legitimately provide older/newer behavior. A deprecated API that still operates correctly is not necessarily a defect.",
  "supportingPublications": [
    "addy-osmani-agent-skill-source-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/source-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
