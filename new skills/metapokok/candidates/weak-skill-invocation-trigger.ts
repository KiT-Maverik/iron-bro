import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "weak-skill-invocation-trigger",
    name: "Weak Skill Invocation Trigger",
    summary: "A skill's always-visible discovery description omits the specific task cases that should activate it, so a capable agent fails to load the relevant instructions.",
    source: "ai",
    category: "AIE",
    areas: ["agent-skills","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A skill exists and contains usable guidance, but its entry-point description gives only a general identity or vague topic rather than the concrete requests and contexts that require it. Since the host routes by the discovery text before reading the skill body, a precise internal procedure may remain unreachable for relevant tasks.",
    consequences: "If the trigger omits required cases, agents may proceed without specialized validation or source context and produce inconsistent outputs across semantically equivalent requests. Users may assume the skill is active because it is installed even when its relevant procedures are never consulted.",
    detection: "Identify the real invocation mechanism (automatic discovery, explicit command or parent router) and list representative user requests, paraphrases and near-negative examples for each intended branch. Inspect the always-visible trigger wording, run routing tests and verify whether applicable requests actually load the skill. Distinguish missing trigger coverage from a known explicit-invocation policy or an unavailable skill installation.",
    recommendations: "Describe the supported task branches and their distinguishing conditions directly in the entry-point metadata, with an explicit parent pointer when needed. Compare recall on relevant requests with false activations on adjacent tasks; weigh additional discovery tokens against reliable routing.",
    exceptions: "A skill invoked solely by a user command need not be discoverable automatically. Some false negatives can reflect host policy or model variability rather than poorly written metadata, so routing behavior should be tested before revising the trigger.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents", "anthropic-skill-creator"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/productivity/writing-for-agents/SKILL-MECHANICS.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
