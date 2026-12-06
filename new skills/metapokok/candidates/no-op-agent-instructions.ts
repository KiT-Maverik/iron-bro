import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "no-op-agent-instructions",
    name: "No-Op Agent Instructions",
    summary: "Instructions consume context without measurably changing agent behavior.",
    source: "ai",
    category: "AIE",
    areas: ["agent-context","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Rules merely request default behavior in generic terms, such as 'be thorough', and provide no distinct constraint or trigger.",
    consequences: "Context is spent on guidance that adds no practical control.",
    detection: "Identify vague directives and compare representative executions with and without them; look for observable behavior differences.",
    recommendations: "Remove ineffective directives or replace them with sharper, observable procedures and completion gates.",
    exceptions: "A directive that looks obvious to a human may still affect a particular model; judge by behavior rather than style alone.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents","matt-pocock-skill-retro"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md","skills/engineering/retro/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
