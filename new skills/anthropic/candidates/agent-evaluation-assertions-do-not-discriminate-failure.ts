import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "agent-evaluation-assertions-do-not-discriminate-failure",
    name: "Agent Evaluation Assertions Do Not Discriminate Failure",
    summary: "Automated agent evaluations grade on assertions that would also pass for incorrect or incomplete outputs, so the suite reports success without testing the claimed behavior.",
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
    problem: "An assertion such as 'output contains a heading' or 'agent responded politely' can pass regardless of whether a generated artifact works or an agent performed the required checks. This is different from having no evaluation: a green metric is present but nondiscriminating. Grading can also fail when an evaluator infers hidden steps from a polished final response rather than checking artifacts or traces.",
    consequences: "A falsely high pass rate masks regressions and encourages optimizing prompts or skills toward easy-to-grade proxies rather than task success. Reported quality changes can be misleading even when runs and baselines are comparable.",
    detection: "For each assertion, identify the specific requirement it claims to measure and the evidence source (artifact, tool trace or execution result). Test a known-bad output and a minimally plausible but incorrect output; check whether the assertion incorrectly passes. Inspect grader output for concrete evidence and compare automatically graded outcomes with a manual sample.",
    recommendations: "Replace vague predicates with observable, case-specific invariants and executable artifact checks where possible. Keep subjective checks explicitly qualitative. Add negative controls that must fail, record why each assertion discriminates correct from incorrect behavior, and rerun both candidate and baseline grading.",
    exceptions: "Broad checks may be useful as auxiliary formatting smoke tests if they are not treated as sufficient proof of task success. Creative or subjective goals may require human judgment instead of artificial numeric assertions.",
    supportingPublications: [
      "anthropic-skill-creator",
      "anthropic-skill-creator-evaluation-schemas",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/skill-creator/SKILL.md",
      "skills/skill-creator/references/schemas.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
