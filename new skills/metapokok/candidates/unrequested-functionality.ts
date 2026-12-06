import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "unrequested-functionality",
    name: "Unrequested Functionality",
    summary: "A change introduces unrelated behavior beyond the authorized scope.",
    source: "ai",
    category: "MNT",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Production logic, API surface or dependencies were added for hypothetical needs not present in the originating issue or spec.",
    consequences: "Review surface, maintenance cost and regression risk grow without corresponding value.",
    detection: "Compare the diff with agreed scope and identify behavior with no justified link to the request.",
    remediation: "Remove or separately propose unrelated additions; keep changes aligned to accepted requirements.",
    exceptions: "Small prerequisites or necessary compatibility work can be in-scope even if not literally enumerated in the spec.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Code Review", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/code-review/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md","skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
