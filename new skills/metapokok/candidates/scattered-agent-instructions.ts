import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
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
    recommendations: "Co-locate a concept's definition, rules and caveats under one accessible heading; use pointers for genuinely separate branches.",
    exceptions: "Separate procedures and references are legitimate when each remains self-contained and links are unambiguous.",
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
