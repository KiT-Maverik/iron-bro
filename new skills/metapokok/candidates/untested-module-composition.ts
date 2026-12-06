import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "untested-module-composition",
    name: "Untested Module Composition",
    summary: "Individually tested units are never exercised together at a meaningful seam.",
    source: "ai",
    category: "TST",
    areas: ["tests","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The critical operation is assembled from several helpers whose isolated tests all pass but whose ordering and data exchange remain unverified.",
    consequences: "Broken wiring and cross-module assumptions survive despite high unit coverage.",
    detection: "Map a key end-to-end operation and compare its integration seams with test coverage; identify untested adapter wiring and orchestration paths.",
    remediation: "Add contract or integration tests at the appropriate outer seam, reusing real internal components.",
    exceptions: "Not every combination needs an integration test; prioritize high-risk interactions and behavior with realistic failure modes.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Improve Codebase Architecture", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/improve-codebase-architecture/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/improve-codebase-architecture/SKILL.md","skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
