import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "test-scope-mismatch-conceals-regressions-outside-target-file",
  "name": "Test Scope Mismatch Conceals Regressions Outside Target File",
  "summary": "A code change is considered regression-checked after only a selected test file runs, even though the change can affect other components with unexecuted tests.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Targeted red-green verification is useful during iteration, but it does not replace broader checks for a change that crosses shared library, API, or build boundaries. A passing test may coexist with failures in dependent packages, integrations, or the full suite. This signal concerns an actual unverified regression surface, not the wording of a completion message.",
  "consequences": "Breakage in downstream consumers can land in the integration branch, triggering CI failures or production regressions later. With repeated partial checks, teams may believe broad test coverage provides protection even though those tests were never executed for the changed revision.",
  "detection": "For a changed module, map its importers and impacted package/test paths; inspect the verification commands and CI workflow for the exact revision. Check whether the reported successful test subset includes those dependents and whether other suite failures were recorded. Where possible run the omitted tests to show a failure or establish risk from the dependency graph. Report only a material coverage gap, not all intentional focused test runs.",
  "recommendations": "Test scope can be selected from the actual dependency impact, with targeted fast checks complemented by broader dependency-aware CI or integration coverage where warranted. Report precisely which revision and consumers were exercised; full-suite execution is one option rather than a universal requirement for every small edit.",
  "exceptions": "A change isolated by proven dependency boundaries may need only a scoped suite. Full suites may be impractical for every edit; a reliable CI gate before merge or an approved risk-based test matrix can provide adequate broader coverage.",
  "supportingPublications": [
    "superpowers-skill-test-driven-development",
    "superpowers-skill-verification-before-completion"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/test-driven-development/SKILL.md",
    "skills/verification-before-completion/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
