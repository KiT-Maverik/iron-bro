import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "orphaned-agent-context-pointer",
    name: "Orphaned Agent Context Pointer",
    summary: "An instruction references a missing, unreachable or unsignaled document.",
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
    problem: "An agent-facing pointer targets material that has moved, been deleted, or has no clear trigger that causes its use.",
    consequences: "Agents lose necessary context and may silently fall back to guesses.",
    detection: "Follow the linked path from each entry point and verify target existence, reachability and suitable trigger wording.",
    recommendations: "Update or remove orphaned links, and ensure conditional targets are reachable from the workflow entry point.",
    exceptions: "References to external resources can be temporary or intentionally optional; only report if the missing target affects intended behavior.",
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
