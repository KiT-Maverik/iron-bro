import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "implementation-coupled-test",
    name: "Implementation-Coupled Test",
    summary: "Tests break during valid internal refactoring despite unchanged behavior.",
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
    problem: "Assertions depend on internal call graphs, intermediate representations or helper structure rather than the externally observable contract.",
    consequences: "Harmless refactors trigger mass test changes and can discourage improving module design.",
    detection: "Review assertions and mocks for coupling to specific collaborators or steps; consider an internal refactor that preserves the public result.",
    remediation: "Test observable outcomes through an agreed public seam and keep implementation-specific probes only where essential.",
    exceptions: "Interaction assertions can be the contract for a logging, auditing, billing or outbound-call interface.",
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
