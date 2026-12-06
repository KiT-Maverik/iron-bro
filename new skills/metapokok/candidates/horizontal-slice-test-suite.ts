import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "horizontal-slice-test-suite",
    name: "Horizontal-Slice Test Suite",
    summary: "Large batches of tests encode imagined structure before vertical behavior is implemented.",
    source: "ai",
    category: "TST",
    areas: ["tests","agent-workflows"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Tests are added wholesale for internal layers before any end-to-end slice validates the feature contract, locking in premature design assumptions.",
    consequences: "The test suite validates shapes rather than outcomes and makes later learning expensive.",
    detection: "Inspect feature history or proposed changes for tests written for unimplemented internal structures without a working behavior slice.",
    remediation: "Implement test-first in small vertical tracer bullets through agreed seams, then add cases based on observed behavior.",
    exceptions: "Up-front contract suites may be appropriate for stable protocols; the concern is unsupported assumptions and sensitivity to real changes.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
