import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "ci-quality-gates-silenced-by-test-skips",
  "name": "Failing CI Made Green by Weakening the Checks",
  "summary": "A build failure disappears because tests, assertions or enforced thresholds were disabled instead of addressing the regression.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "ci-cd",
    "tests"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Contributors or code agents may add .skip, remove a failing assertion, introduce type/lint suppressions or alter CI exit handling until the status is green. The guard no longer checks the failure it was meant to prevent.",
  "consequences": "Faulty changes can merge while successful checks provide false assurance. Repeated bypasses cause quality thresholds to drift, including around security and data correctness.",
  "detection": "Diff CI config, test files and constraints against the merge base. Look for skip directives, missing tests, weakened assertions, changed thresholds, new suppressions and jobs that no longer fail. Recreate the original check when feasible and review exception approvals.",
  "recommendations": "Restore the check and repair the implementation or test; if genuinely blocked, record an owned time-limited quarantine with alternative coverage. Add a diff-aware anti-bypass guard and prove an intentional negative fixture fails.",
  "exceptions": "Approved temporary quarantines for infrastructure outages or flaky tests can be legitimate if tracked, constrained and replaced. A documented policy reset differs from silently weakening an agreed gate.",
  "supportingPublications": [
    "addy-osmani-agent-skill-constraint-driven-development",
    "addy-osmani-agent-skill-ci-cd-and-automation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/constraint-driven-development/SKILL.md",
    "skills/ci-cd-and-automation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
