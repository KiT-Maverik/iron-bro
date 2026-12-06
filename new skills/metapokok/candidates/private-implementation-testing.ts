import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "private-implementation-testing",
    name: "Private Implementation Testing",
    summary: "Tests directly exercise private methods or internal implementation paths.",
    source: "ai",
    category: "TST",
    areas: ["tests"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Test code reaches into private or non-public helpers rather than the module interface, making it sensitive to structural changes.",
    consequences: "Internal refactors become costly and tests may bypass the invariants enforced by the intended interface.",
    detection: "Find tests importing internal entry points or using reflective/private access; check if equivalent behavior can be tested through the public contract.",
    remediation: "Move important checks to a stable seam; keep only narrowly justified private tests for algorithmic units.",
    exceptions: "A deliberately exported stable utility is public for its own consumers and is not an internal testing violation.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/SKILL.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
