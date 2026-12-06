import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "implicit-invocation-order",
    name: "Implicit Invocation Order",
    summary: "An interface requires a hidden sequence of calls to work correctly.",
    source: "ai",
    category: "RLB",
    areas: ["repository","api"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "An apparently general API only functions after specific methods have been called in a particular order, without making that order part of the contract.",
    consequences: "Callers acquire temporal coupling and subtle runtime failures when procedures evolve.",
    detection: "Inspect initialization and mutation call sequences; try valid-looking reorderings and check whether the API rejects invalid states or silently misbehaves.",
    remediation: "Use an atomic operation, explicit state machine or type-safe staged API; otherwise document and enforce the ordering contract.",
    exceptions: "An inherently sequential protocol is legitimate when transitions are explicit, validated, and predictable.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
