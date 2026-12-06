import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "missing-architectural-decision-rationale",
    name: "Missing Architectural Decision Rationale",
    summary: "A consequential non-obvious architectural trade-off has no durable rationale.",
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
    problem: "A difficult-to-reverse decision with surprising alternatives cannot be explained by code, specs or nearby records, making future changes likely to re-litigate it.",
    consequences: "Maintainers reverse careful trade-offs unknowingly or waste effort debating them repeatedly.",
    detection: "Identify decisions that are hard to reverse, surprising and based on genuine trade-offs; check for recorded context and rejected options.",
    remediation: "Record a concise ADR with context, decision, alternatives and consequences, linked from the relevant module.",
    exceptions: "Not every implementation choice merits an ADR; self-evident, easy-to-reverse or temporary decisions do not qualify.",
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
