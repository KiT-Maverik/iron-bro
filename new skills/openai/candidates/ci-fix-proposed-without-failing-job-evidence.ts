import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "ci-fix-proposed-without-failing-job-evidence",
  name: "CI Fix Proposed Without Failing Job Evidence",
  summary: "An automation agent changes code in response to a red CI status without locating the failing job, relevant logs, and an attributable failure mechanism.",
  source: "ai",
  category: "AIE",
  areas: ["ci-cd","agent-workflows"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["github-actions"],
  agentEnvironments: ["codex"],
  problem: "A PR check summary states that something failed but rarely reveals why. An agent that guesses from the last changed file or blindly reruns builds may modify unrelated code, especially when several workflows, external checks, or transient infrastructure failures are present. Missing logs are an investigation limitation, not a reason to invent root cause or misclassify a provider failure as application code.",
  consequences: "Speculative fixes can introduce regressions while leaving the original failure unresolved; repeated re-runs consume CI capacity and may obscure a genuinely flaky or external dependency. Reviewers lose a traceable connection between code changes and failing evidence.",
  detection: "Inspect the agent's CI triage flow and a representative failed PR. Verify that it resolves the exact failing check, workflow/job/run ID, head commit, and relevant error log (or records why logs are inaccessible) before modifying code. Separate GitHub Actions failures from external provider checks. Compare the proposed change against the specific failed step and try to reproduce the failure locally when feasible; report only when decisions materially depend on unavailable or ignored evidence.",
  recommendations: "Require a bounded failure evidence bundle: check name, run/job URL, commit SHA, concise relevant log excerpt, failure classification, and a hypothesis tied to the affected code/config. Escalate inaccessible external logs rather than guessing. Apply the narrow fix, run the pertinent local check, and re-evaluate the same CI job or new run; record residual uncertainty when the failure cannot be reproduced.",
  exceptions: "Known deterministic failures with already captured, matching logs do not require refetching every artifact. A consciously chosen infrastructure retry may be appropriate before code changes, and code changes without log access should be labeled provisional rather than claimed as verified fixes.",
  supportingPublications: ["openai-skill-gh-fix-ci"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/gh-fix-ci/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
