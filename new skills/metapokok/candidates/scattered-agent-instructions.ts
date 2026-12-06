import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "scattered-agent-instructions",
    name: "Scattered Agent Instructions",
    summary: "Interdependent definitions, rules and caveats are fragmented across documents.",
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
    problem: "An agent must assemble a single concept from separated instruction locations, making it easy to see its rule without its exceptions.",
    consequences: "Agents apply partial rules and maintainers update only one fragment.",
    detection: "Trace one recurring instruction concept and locate all definitions, decisions and caveats required to execute it correctly.",
    remediation: "Co-locate a concept's definition, rules and caveats under one accessible heading; use pointers for genuinely separate branches.",
    exceptions: "Separate procedures and references are legitimate when each remains self-contained and links are unambiguous.",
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
