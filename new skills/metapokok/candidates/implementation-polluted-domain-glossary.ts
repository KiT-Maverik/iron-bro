import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "implementation-polluted-domain-glossary",
    name: "Implementation-Polluted Domain Glossary",
    summary: "A domain glossary mixes business meanings with volatile implementation details.",
    source: "ai",
    category: "MNT",
    areas: ["documentation"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Definitions meant to stabilize domain language are dominated by tables, helper names, transport formats or design decisions rather than business concepts.",
    consequences: "Business vocabulary becomes tied to technology and agents confuse domain semantics with accidental structure.",
    detection: "Inspect glossary entries for definitions that only make sense if a particular implementation remains unchanged.",
    remediation: "Define domain terms independently; move implementation choices to code docs or ADRs.",
    exceptions: "A minimal technical example may clarify a concept, provided the definition remains technology-independent.",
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
