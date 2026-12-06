import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "inconsistent-domain-vocabulary",
    name: "Inconsistent Domain Vocabulary",
    summary: "One domain concept is named inconsistently across public code and documentation.",
    source: "ai",
    category: "MNT",
    areas: ["repository","documentation"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Different modules use competing labels for the same business entity or operation, obscuring which rules and changes belong together.",
    consequences: "Misunderstanding spreads between teams and coding agents; redundant models and incorrect integrations emerge.",
    detection: "Compare glossary definitions to exported types, method names and API terms around the same domain concept.",
    remediation: "Choose precise canonical domain terms and align public contracts and documentation incrementally.",
    exceptions: "Synonyms at external integration edges or deliberate bounded-context translations can be correct when explicit.",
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
