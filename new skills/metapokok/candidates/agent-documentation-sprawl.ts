import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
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
    recommendations: "Disclose branch-specific reference material behind explicit links and split workflows only along genuine invocation or sequence boundaries.",
    exceptions: "A long flat reference document can be appropriate when all rules are peers and needed together.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
