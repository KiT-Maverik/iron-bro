import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "duplicated-agent-instructions",
    name: "Duplicated Agent Instructions",
    summary: "One behavioral requirement is maintained in several authoritative places.",
    source: "ai",
    category: "AIE",
    areas: ["documentation","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Multiple steering files or skills repeat the same normative rule instead of sharing one source of truth.",
    consequences: "Copies drift, stale versions compete, and context load grows.",
    detection: "Search relevant instruction paths for semantic repeats and identify which copy agents actually follow; do not assume intentional keyword repetition is duplication.",
    remediation: "Retain one authoritative statement and replace other copies with concise pointers where appropriate.",
    exceptions: "Repeating a short leading term is deliberate priming and not the same as duplicating the rule's meaning.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
