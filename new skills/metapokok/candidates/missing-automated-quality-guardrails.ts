import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "missing-automated-quality-guardrails",
    name: "Missing Automated Quality Guardrails",
    summary: "Routine mechanical defects are not blocked by executable project checks.",
    source: "ai",
    category: "EFC",
    areas: ["ci-cd","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A repository repeatedly suffers syntax, import, formatting or type violations that an available linter, typechecker or test suite could catch, but the checks are absent, disabled, or not wired into CI.",
    consequences: "Automated contributions repeatedly regress on preventable errors and reviews waste time rechecking mechanics.",
    detection: "Inspect the repository's own scripts and workflows; prove a representative violation passes unchecked before claiming a missing guardrail.",
    remediation: "Wire existing checks into a reliable gate and add a narrowly targeted rule for recurring mechanical mistakes.",
    exceptions: "Experimental repos or intentionally untested prototypes may accept the cost; do not require every possible check by default.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Retrospective", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/retro/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/retro/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
