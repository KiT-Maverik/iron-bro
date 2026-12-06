import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "vague-agent-completion-criteria",
    name: "Vague Agent Completion Criteria",
    summary: "An agent workflow says when to stop without an observable success condition.",
    source: "ai",
    category: "AIE",
    areas: ["agent-workflows","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Instructions use completion gates such as 'understand enough' or 'finish the review' without concrete, checkable outcomes.",
    consequences: "Agents end steps prematurely or inconsistently and are drawn toward visible later steps.",
    detection: "Inspect every consequential workflow step for a testable stop condition and whether a run could claim completion without evidence. For implementation-plan tasks, check observable results and evidence required to prove completion, rather than named coding steps alone; identify whether incompatible outcomes could both be declared complete.",
    recommendations: "Define explicit verifiable criteria tied to artifacts, checks or decisions and test them on example runs.",
    exceptions: "Exploratory work can have judgment-based milestones; not every creative step needs a numeric threshold.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents", "superpowers-skill-writing-plans"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
