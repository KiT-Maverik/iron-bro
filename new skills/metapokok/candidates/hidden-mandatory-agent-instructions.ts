import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "hidden-mandatory-agent-instructions",
    name: "Hidden Mandatory Agent Instructions",
    summary: "Rules needed by every execution are buried behind optional references.",
    source: "ai",
    category: "AIE",
    areas: ["agent-context","documentation"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A mandatory step or invariant lives only in material reached conditionally, with no reliable pointer requiring the agent to read it.",
    consequences: "Required checks are silently skipped depending on what the agent happens to read.",
    detection: "Follow the normal execution path and identify critical rules in optional docs; inspect whether the parent points to the target in all applicable branches.",
    recommendations: "Inline non-negotiable essentials or strengthen required pointer conditions so the document cannot be skipped.",
    exceptions: "Detailed branch-specific guidance legitimately belongs in conditional references when the entry point correctly routes to it.",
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
