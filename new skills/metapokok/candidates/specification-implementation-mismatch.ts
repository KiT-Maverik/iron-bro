import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "specification-implementation-mismatch",
    name: "Specification Implementation Mismatch",
    summary: "The implementation provides behavior that conflicts with its explicit specification.",
    source: "ai",
    category: "CRS",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A completed feature appears structurally present but implements the wrong semantics, lifecycle, API contract or edge-case rules.",
    consequences: "Users receive behavior they did not agree to and reviews can mistakenly approve the change.",
    detection: "Trace a testable spec statement through the implementation and observable results; distinguish contradiction from mere incomplete coverage.",
    remediation: "Align behavior with the authoritative specification and add contract-level tests for the discrepancy.",
    exceptions: "Where no authoritative spec exists or requirements changed legitimately, first settle the expected behavior.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Code Review", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/code-review/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — To Spec", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/to-spec/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md","skills/engineering/to-spec/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
