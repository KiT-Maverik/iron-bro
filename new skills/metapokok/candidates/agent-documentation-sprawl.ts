import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "agent-documentation-sprawl",
    name: "Agent Documentation Sprawl",
    summary: "Agent-facing documents are too long to use reliably even if individual rules are relevant.",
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
    problem: "A monolithic skill or steering file mixes many branches and references so the core executable steps are hard to locate.",
    consequences: "Agent attention spreads thinly and future edits increase maintenance burden.",
    detection: "Review document size relative to its task branches; check whether conditional material buries current steps or makes route selection ambiguous.",
    remediation: "Disclose branch-specific reference material behind explicit links and split workflows only along genuine invocation or sequence boundaries.",
    exceptions: "A long flat reference document can be appropriate when all rules are peers and needed together.",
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
