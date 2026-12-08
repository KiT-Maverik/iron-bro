import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "non-exhaustive-agent-completion-criteria",
    name: "Non-Exhaustive Agent Completion Criteria",
    summary: "A completion rule permits a partial outcome where full coverage is required.",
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
    problem: "The workflow only requires 'write a change list' or 'review some cases' when correctness depends on accounting for every relevant item.",
    consequences: "Results appear complete while files, requirements or cases remain unchecked.",
    detection: "Compare the required task scope with quantifiers in completion rules and inspect whether ignored items can pass unnoticed.",
    recommendations: "State the required coverage explicitly, such as every changed module accounted for, and provide a bounded inventory against which to verify.",
    exceptions: "Sampling is valid when explicitly authorized; exhaustive requirements should be limited to a well-defined scope.",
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
