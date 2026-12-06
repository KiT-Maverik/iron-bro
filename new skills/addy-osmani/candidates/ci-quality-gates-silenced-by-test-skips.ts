import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "ci-quality-gates-silenced-by-test-skips",
  "name": "Quality Gate Made Green by Weakening the Checks",
  "summary": "A failing CI or AI evaluation gate is made to pass by disabling checks, lowering thresholds, removing failing cases or changing expected results without a justified requirement change.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "ci-cd",
    "tests",
    "model-integration"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A contributor or agent can silence failures by skipping tests, removing assertions, introducing type/lint suppressions, altering CI exit handling, lowering AI-evaluation thresholds or deleting difficult evaluation cases. A passing result then reflects weaker evidence, not corrected behavior, unless a revised criterion was independently justified.",
  "consequences": "If a guardrail is weakened without addressing the underlying defect, faulty code or regressed agent behavior may be released while the gate appears green. AI evaluation results can conceal safety, tool-selection or task-completion failures; untracked rubric changes also destroy comparisons against historical baselines.",
  "detection": "Compare CI config, tests, AI evaluation datasets, scoring rubrics, thresholds and expected outputs against the previous approved baseline. Inspect new skips, missing cases, deleted assertions, relaxed pass scores, suppressions and jobs ignoring failures. Reproduce representative original failures where feasible, inspect agent traces, and determine whether changes were independently reviewed and evidence-backed.",
  "recommendations": "Prefer preserving or versioning the original baseline while investigating the failed behavior. If a metric bug, mislabeled ground truth, proven infrastructure flakiness or approved requirement change justifies an exception, retain the rationale and alternative coverage. Diff-aware anti-bypass checks and stable-threshold comparisons can help identify apparent improvements caused only by a weaker gate.",
  "exceptions": "Evidence-backed acceptance-criteria changes, corrected mislabeled cases and documented temporary flaky-test quarantines can justify adjusted gates if the previous criteria remain traceable. Deliberately lighter draft CI is not evidence of hiding a production acceptance requirement.",
  "supportingPublications": [
    "addy-osmani-agent-skill-constraint-driven-development",
    "addy-osmani-agent-skill-ci-cd-and-automation",
    "google-skills-agent-platform-eval-flywheel"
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
