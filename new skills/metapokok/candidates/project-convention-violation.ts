import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "project-convention-violation",
    name: "Project Convention Violation",
    summary: "A change contradicts a documented project-specific engineering convention.",
    source: "ai",
    category: "CDQ",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The implementation ignores an authoritative local standard or architectural decision despite alternatives compliant with the project contract.",
    consequences: "Inconsistent code weakens maintenance expectations and undermines automated agent workflows.",
    detection: "Cite a specific current rule from project docs or tooling and locate the code that contradicts it; account for intentional exemptions.",
    remediation: "Conform the change to the recorded convention or revise the convention through an explicit decision.",
    exceptions: "A generic personal preference or Fowler smell is not a hard violation without an applicable project rule.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Code Review", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/code-review/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
