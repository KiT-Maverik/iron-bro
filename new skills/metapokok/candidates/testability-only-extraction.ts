import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "testability-only-extraction",
    name: "Testability-Only Extraction",
    summary: "Tests target extracted helpers while leaving risky composition unchecked.",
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
    problem: "Code was fragmented into easy-to-unit-test pieces, but the actual bugs can occur in how those pieces are wired together or invoked.",
    consequences: "Test suites report coverage while missing integration defects and increasing production fragmentation.",
    detection: "Trace critical behavior through the public interface and find whether its orchestration is exercised; identify helpers whose tests provide coverage without checking composition.",
    remediation: "Design a stable testable seam around the whole behavior and add behavioral tests there; remove redundant private-helper tests.",
    exceptions: "Private pure-function tests may be appropriate for costly algorithms, provided the main composition is also checked where needed.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Improve Codebase Architecture", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/improve-codebase-architecture/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/improve-codebase-architecture/SKILL.md","skills/engineering/codebase-design/DEEPENING.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
