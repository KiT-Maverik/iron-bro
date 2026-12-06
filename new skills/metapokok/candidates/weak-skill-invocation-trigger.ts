import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "weak-skill-invocation-trigger",
    name: "Weak Skill Invocation Trigger",
    summary: "A skill's discovery text fails to name the situations that should invoke it.",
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
    problem: "The always-loaded description or navigation pointer lacks distinct trigger branches, so an agent misses a relevant skill despite its existence.",
    consequences: "Important procedures are not reached reliably, producing inconsistent agent results.",
    detection: "Inspect the deployed skill entrypoint and the host's discovery mechanism. Compare real user prompts with the skill's intended tasks, including paraphrases and near-negative examples. Verify in a test run that relevant requests actually fail to load the skill; exclude skills invoked only through explicit commands.",
    recommendations: "Rewrite the pointer around the task and distinct trigger cases; test invocation with representative prompts.",
    exceptions: "User-invoked skills intentionally need not have autonomous triggers. Invocation reliability is model-dependent and must be tested rather than assumed.",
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
