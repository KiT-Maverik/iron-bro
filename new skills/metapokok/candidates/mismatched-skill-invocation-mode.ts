import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "mismatched-skill-invocation-mode",
    name: "Mismatched Skill Invocation Mode",
    summary: "Skill invocation configuration contradicts how the workflow is expected to be reached.",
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
    problem: "A skill needed automatically has model invocation disabled, or a purely manual command carries an always-loaded discovery description without purpose.",
    consequences: "Required capabilities remain unreachable by agents or unnecessary descriptions consume permanent context.",
    detection: "Inspect invocation flags, descriptions and actual callers; identify paths that depend on autonomous skill discovery.",
    recommendations: "Choose an explicit manual or model-invoked policy for each skill and supply the trigger description only when model discovery is intended.",
    exceptions: "Manual invocation and autonomous reach are deliberate product choices, not universally good or bad.",
    supportingPublications: ["matt-pocock-skill-writing-for-agents"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL-MECHANICS.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
