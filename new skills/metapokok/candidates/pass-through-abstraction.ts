import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "pass-through-abstraction",
    name: "Pass-Through Abstraction",
    summary: "An abstraction adds indirection without useful behavior or isolation.",
    source: "ai",
    category: "ARC",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A module mostly forwards its inputs to another module and exposes the same operations, making consumers learn an additional layer without hiding decisions, policy, or external variability.",
    consequences: "Changes must traverse multiple files; debugging and navigation take longer without reducing coupling.",
    detection: "Trace representative calls through the intermediary and list what it owns. Use the deletion test to determine whether the layer removes a contract or merely an extra hop.",
    remediation: "Remove the intermediary or move meaningful orchestration and invariant enforcement into it when justified.",
    exceptions: "A transport adapter, anti-corruption layer, authorization boundary, or genuinely replaceable implementation may legitimately look thin.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
