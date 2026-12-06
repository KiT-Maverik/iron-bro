import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "orphaned-agent-context-pointer",
    name: "Orphaned Agent Context Pointer",
    summary: "An agent instruction points to task-critical material that has moved, been removed or cannot be retrieved through the stated reference, leaving the prescribed workflow without required context.",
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
    problem: "A steering file, skill or agent wiki includes a link, import or context pointer to a document that no longer exists at the recorded path or is unreachable through the tools and permissions available to the agent. A well-worded trigger cannot recover a missing target; the failure is broken reference resolution, separate from a weak invocation description that fails to decide when a valid source should be loaded.",
    consequences: "If a required reference cannot be loaded, an agent may skip project-specific constraints, invent missing instructions or stop partway through a task. Link rot can hide behind an apparently intact entry point until the affected branch is invoked.",
    detection: "Enumerate actionable context pointers in the loaded skill entry points and follow each to the exact resource at the intended version. Verify path spelling, target existence, permission and host-relative resolution in the actual agent environment. Confirm the missing material is needed for a legitimate task branch, and distinguish a missing file from valid optional references or from model-invocation routing errors when the file exists.",
    recommendations: "Consider restoring or correcting the intended reference, preserving stable versioned locations or supplying an explicit available alternative when the resource was intentionally retired. A small reachability check for required pointers can detect drift before agents depend on missing material.",
    exceptions: "Optional background links, archived references and intentionally external documentation do not need to be universally reachable if the workflow can function safely without them. A valid source with a poorly targeted trigger belongs to a separate discoverability investigation.",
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
