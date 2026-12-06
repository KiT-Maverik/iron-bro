import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "shallow-module",
    name: "Shallow Module",
    summary: "A module exposes nearly as much complexity as it hides.",
    source: "ai",
    category: "ARC",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A wrapper or service exposes so many methods, parameters, invariants, or decisions that callers must understand its internal behavior to use it. The interface provides little leverage over directly handling the operation.",
    consequences: "Callers gain little simplification, maintenance remains distributed, and tests cover the wrapper rather than meaningful behavior.",
    detection: "Inspect the interface a real caller must learn, including configuration, error modes, and implicit constraints; compare that cost to the behavior hidden behind it. Apply the deletion test: if deleting it removes complexity instead of moving it to callers, suspect shallowness.",
    remediation: "Consolidate cohesive behavior into a smaller, outcome-oriented interface; retain necessary internal composition without exposing it.",
    exceptions: "A small adapter with little code can still be valuable when it isolates a real external system, enforces a contract, or supplies a proven seam.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Improve Codebase Architecture", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/improve-codebase-architecture/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
