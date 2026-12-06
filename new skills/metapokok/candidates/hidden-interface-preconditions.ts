import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "hidden-interface-preconditions",
    name: "Hidden Interface Preconditions",
    summary: "A public interface relies on prerequisites that callers cannot discover.",
    source: "ai",
    category: "CRS",
    areas: ["repository","api"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Correct use of a function or module requires undocumented state, configuration, invariant, or environmental assumptions not expressed or validated by its interface.",
    consequences: "Misuse becomes easy; behavior fails far from the missing prerequisite and each caller must rediscover constraints.",
    detection: "Inspect callers for repeated preparatory steps, defensive comments, and undocumented setup; simulate reasonable usage consistent with the declared contract.",
    remediation: "Make preconditions explicit in types, documentation or validation; simplify the interface so unnecessary prerequisites disappear.",
    exceptions: "Internal invariants invisible to callers are not an issue; a prerequisite may be documented outside a signature if that is the established public contract.",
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
