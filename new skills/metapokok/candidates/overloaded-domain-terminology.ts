import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "overloaded-domain-terminology",
    name: "Overloaded Domain Terminology",
    summary: "A single domain word names several materially different concepts.",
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
    problem: "Terms such as 'account', 'user' or 'session' are used across distinct concepts without disambiguation or documented context.",
    consequences: "Specifications, interfaces and reviews silently refer to different things under one name.",
    detection: "List concrete scenarios and compare identifiers, invariants and life cycles behind the shared word.",
    remediation: "Separate distinct concepts with clear names and glossary definitions, and propagate names to relevant contracts.",
    exceptions: "Well-established contextual shorthand is fine when the boundary makes meaning unambiguous.",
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
