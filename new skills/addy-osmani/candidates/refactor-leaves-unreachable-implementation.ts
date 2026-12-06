import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "refactor-leaves-unreachable-implementation",
  "name": "Refactor Leaves Obsolete Reachable-Looking Code Behind",
  "summary": "A refactor replaces a code path but leaves unused functions, exports or duplicated wrappers that appear to remain authoritative.",
  "source": "ai",
  "category": "MNT",
  "areas": [
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Moving behavior to a canonical module without removing an unreachable former implementation creates multiple plausible maintenance targets. Dead-code status must be established from actual references and runtime entrypoints, not file size.",
  "consequences": "Future changes may be made to the wrong code, stale dependencies may remain installed, and obsolete logic can be accidentally reactivated without coverage.",
  "detection": "Use reference search, type/lint reports and route/plugin registration to trace the old symbol after a refactor. Check reflection, serialization and external package consumers before declaring it unused. Confirm the replacement is the active implementation.",
  "recommendations": "Remove truly unreachable code and stale exports, adjust docs/imports, and verify build, tests and runtime registration. For public APIs, deprecate compatibly before removal.",
  "exceptions": "Plugin entrypoints, reflection and published library exports can be live without direct local imports. Preserve purposeful compatibility layers and generated code.",
  "supportingPublications": [
    "addy-osmani-agent-skill-code-review-and-quality",
    "addy-osmani-agent-skill-code-simplification"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/code-review-and-quality/SKILL.md",
    "skills/code-simplification/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
