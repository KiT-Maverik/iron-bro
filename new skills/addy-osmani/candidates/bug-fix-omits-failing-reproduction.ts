import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "bug-fix-omits-failing-reproduction",
  "name": "Bug Fix Lacks a Reproducible Regression Check",
  "summary": "A bug patch changes code without a reproducible failure scenario or check that would distinguish the old broken behavior from the expected one.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Without a triggering input, environment and observable symptom, an edit can address a stack trace rather than its cause. A test that passes with both old and new implementations gives no evidence that the regression is prevented.",
  "consequences": "Wrong assumptions can produce symptom-only patches, and the defect can reappear during future refactors. Reviewers cannot tell what demonstrated the correction.",
  "detection": "Inspect report, diff, tests and test commands. Identify the smallest failing scenario and determine whether the new test fails against the pre-fix state. Run the relevant old/new comparison where practical; allow reliable integration checks in place of unit tests.",
  "recommendations": "Add a focused failing reproduction, correct the root cause, run the isolated check and the relevant regression suite. Record manual reproduction steps and environmental limitations for cases that cannot be automated.",
  "exceptions": "Hardware-specific or nondeterministic incidents may require simulation or carefully recorded production telemetry rather than a deterministic unit test. Do not write a false-confidence test merely to satisfy a ritual.",
  "supportingPublications": [
    "addy-osmani-agent-skill-debugging-and-error-recovery",
    "addy-osmani-agent-skill-test-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/debugging-and-error-recovery/SKILL.md",
    "skills/test-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
