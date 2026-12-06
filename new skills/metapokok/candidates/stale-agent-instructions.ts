import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "stale-agent-instructions",
    name: "Stale Agent Instructions",
    summary: "Agent documentation describes an obsolete repository state or workflow.",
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
    problem: "Steering files contain facts about paths, commands, rules or decisions that no longer hold, without revision context or supersession.",
    consequences: "Agents follow wrong procedures, use missing files or reintroduce retired conventions.",
    detection: "Check operational claims against the current repository and commits; prefer dated references for historical records.",
    recommendations: "Update active instructions and mark historic claims with date or commit and supersession status.",
    exceptions: "Intentional historical notes are not stale instructions when clearly dated and not presented as current rules.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents","matt-pocock-skill-chief-of-staff"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/in-progress/chief-of-staff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
