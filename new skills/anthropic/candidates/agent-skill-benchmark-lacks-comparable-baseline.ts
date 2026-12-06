import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-skill-benchmark-lacks-comparable-baseline",
    name: "Agent Skill Benchmark Lacks a Comparable Baseline",
    summary: "Skill evaluations report successes or improvements without comparing the candidate against the previous version or a no-skill control on equivalent tasks and conditions.",
    source: "ai",
    category: "TST",
    areas: [
      "agent-skills",
      "tests"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A with-skill score alone measures task performance, not the contribution of the skill. The model may solve easy tasks without the instructions, while an apparently improved score can reflect different prompts, fixtures, model settings or sampling. This signal concerns missing control comparisons rather than insufficient test-case coverage.",
    consequences: "Teams may keep larger or more prescriptive skills with no demonstrated benefit, ship regressions, or attribute improvements to the wrong change. Cost and latency changes remain uninterpretable without comparable conditions.",
    detection: "Review evaluation manifests and run logs for baseline identity, prompts, input files, model/configuration, grading criteria and repeated runs. Verify that the same tasks were exercised with and without the proposed skill (or with the old version) and that reported differences are computed from corresponding cases. Look for comparisons drawn from unrelated historical runs.",
    recommendations: "Run matched baseline and candidate evaluations on the same fixtures and comparable host/model settings. For a new skill, use no skill as a control; for revisions, use an immutable old-skill snapshot. Report per-case outcomes, repetitions and uncertainty, plus cost/time where relevant. Keep qualitative human comparisons alongside quantitative grades.",
    exceptions: "A smoke test intended only to show that a skill loads is not a causal improvement claim. A baseline may be impractical for a specialized irreversible task; in that case do not report measured improvement.",
    supportingPublications: [
      "anthropic-skill-creator"
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/skill-creator/SKILL.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
