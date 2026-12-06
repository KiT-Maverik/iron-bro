import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "duplicated-agent-instructions",
    name: "Duplicated Agent Instructions",
    summary: "The same normative agent rule is maintained independently in multiple instruction locations, allowing conflicting versions to govern equivalent tasks.",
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
    problem: "Project, repository, skill or host steering files each contain independently editable copies of a requirement with overlapping applicability. When a rule changes, one copy can diverge while agents load different subsets or precedence orders, leaving the effective instruction ambiguous.",
    consequences: "If the copies diverge, agents can perform different validation or permission steps for the same task depending on which instruction path loads. Even before divergence, independent copies can increase review and change coordination costs, but repeated text alone does not prove runtime harm.",
    detection: "Identify a specific governing rule and map each authoritative copy, its scope, precedence and the execution paths that load it. Compare wording and concrete decision cases, then inspect change history or test representative contexts for divergence. Mere repeated keywords, examples or intentional high-priority reminders are not equivalent duplicate policies.",
    recommendations: "Consider one maintained normative source with clear context-appropriate references or generated copies where the host requires separate files. Where repetition is operationally necessary, make precedence and synchronization explicit and test the effective instruction set after changes.",
    exceptions: "An identical short reminder at a relevant decision point can be intentional and useful. Separate scoped policies that happen to use similar language are not duplicates when they govern different audiences or environments.",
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
