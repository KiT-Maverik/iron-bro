import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "internal-collaborator-mocking",
    name: "Internal Collaborator Mocking",
    summary: "Tests mock the system's own collaborators instead of exercising cohesive behavior.",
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
    problem: "Mocking of internal classes or functions replaces the behavior meant to be verified, so assertions mostly prove a pre-arranged call choreography.",
    consequences: "Mock expectations become coupled to topology while bugs in real collaboration remain hidden.",
    detection: "Inspect what each mock replaces; ask whether a real in-process module could run and whether the remaining assertions check a useful result.",
    remediation: "Use real internal collaborators; substitute true external systems, clocks, filesystem boundaries, or other justified seams.",
    exceptions: "Heavy integrations or expensive side effects can justify test doubles when the replaced boundary is explicit and the trade-off is documented.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/mocking.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
