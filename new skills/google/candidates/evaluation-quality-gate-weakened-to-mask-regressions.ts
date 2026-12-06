import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "evaluation-quality-gate-weakened-to-mask-regressions",
  "name": "Evaluation Quality Gate Weakened to Mask Regressions",
  "summary": "An AI-agent evaluation is made to pass by lowering grading thresholds, removing failing cases or editing expected outcomes instead of correcting measured behavior.",
  "source": "ai",
  "category": "TST",
  "areas": [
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
  "problem": "Changing the metric bar or fixtures after observing failures without a documented product requirement change breaks comparison with the previous baseline. A passing result then measures an easier test, not a better agent.",
  "consequences": "Release decisions may accept regressions in safety, tool selection or task completion while dashboards show apparent improvement. Repeated threshold changes also obscure whether fixes actually work.",
  "detection": "Review evaluation dataset and rubric diffs alongside agent/prompt/model changes, failure traces and before/after scores. Look for removed flaky cases, reduced thresholds, altered expected values or selective omissions. Check whether changes were independently justified and approved before treating them as suspicious.",
  "remediation": "Restore or version the original evaluation baseline, investigate failed cases by failure category, and fix agent behavior or isolate proven infrastructure noise. Add representative multi-turn and regression cases, compare metrics at unchanged thresholds and document any legitimate criteria revision separately.",
  "exceptions": "An evidence-backed change in the product's acceptance criteria, metric bug fix or mislabeled ground truth may justify changing a rubric or dataset. Non-determinism is not automatically a product defect, but it must be measured rather than silently filtered away.",
  "supportingPublications": [
    "google-skills-agent-platform-eval-flywheel"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/agent-platform-eval-flywheel/SKILL.md",
    "skills/cloud/agent-platform-eval-flywheel/references/failure_patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
