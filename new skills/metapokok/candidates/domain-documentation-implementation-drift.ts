import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "domain-documentation-implementation-drift",
    name: "Domain Documentation Implementation Drift",
    summary: "The documented domain model disagrees with implemented behavior.",
    source: "ai",
    category: "MNT",
    areas: ["documentation","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Glossary definitions or domain relationships state constraints that the system's types, APIs or transaction logic no longer follow.",
    consequences: "Agents and maintainers design changes based on an inaccurate model, causing contract errors.",
    detection: "Trace significant glossary claims into actual code paths and test edge cases where the two disagree.",
    remediation: "Resolve the discrepancy deliberately: update code to match valid rules or revise the model and record the decision.",
    exceptions: "A proposal or future-state domain document is not intended as an as-built model when clearly labeled.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Domain Modeling", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/domain-modeling/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/domain-modeling/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
