import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "unversioned-agent-knowledge",
    name: "Unversioned Agent Knowledge",
    summary: "Persistent agent knowledge presents historical facts as current without temporal context.",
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
    problem: "A handoff or agent wiki asserts facts about code, branches or policies without a date or commit, and a later session treats them as live state.",
    consequences: "Outdated assumptions survive across sessions and lead to incorrect edits or duplicate work.",
    detection: "Inspect knowledge entries for code-state claims lacking timestamps or immutable references; check whether follow-up agents revalidate them.",
    recommendations: "Date observations, cite commit-specific evidence and require state revalidation before acting.",
    exceptions: "Stable conceptual explanations need not be timestamped like fast-changing branch or implementation facts.",
    supportingPublications: ["matt-pocock-skill-chief-of-staff","matt-pocock-skill-handoff"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/in-progress/chief-of-staff/SKILL.md","skills/productivity/handoff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
