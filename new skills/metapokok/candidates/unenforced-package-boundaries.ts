import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "unenforced-package-boundaries",
    name: "Unenforced Package Boundaries",
    summary: "Declared package ownership rules are not enforced and consumers cross private internals.",
    source: "ai",
    category: "ARC",
    areas: ["repository","dependencies"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Documentation claims packages expose controlled entry points, yet deep imports and cyclical dependencies are possible and occur without failing a check.",
    consequences: "Internals become de facto APIs and module ownership deteriorates as code evolves.",
    detection: "Identify the declared public surface, inspect real cross-package imports, and verify whether a boundary-violation fixture fails the configured lint command.",
    remediation: "Enforce agreed public entry-point boundaries and cycle checks in CI, validating the rule with a known-bad import.",
    exceptions: "Monorepos that intentionally share internals or expose deep subpath exports need conventions tailored to that design.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Setup TS Deep Modules", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/setup-ts-deep-modules/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/in-progress/setup-ts-deep-modules/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
