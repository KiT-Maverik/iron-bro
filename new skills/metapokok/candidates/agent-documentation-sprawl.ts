import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "agent-documentation-sprawl",
    name: "Agent Documentation Sprawl",
    summary: "An agent's entry-point instructions bury task-critical steps among large amounts of conditionally relevant material, making the required execution path difficult to find.",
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
    problem: "A skill or steering document interleaves unrelated workflows, examples and optional background without a reliable route to the specific steps needed for an invocation. The risk is loss of discoverability for applicable requirements, not document length by itself: essential checks can be pushed out of the material actually read or become disconnected from the branch that requires them.",
    consequences: "If task-critical steps remain buried, an agent may miss validations, use the wrong branch or omit context needed for a safe result. Reviewers may receive inconsistent outputs for equivalent requests, while maintainers must update repeated navigation cues without confidence that the changes reach execution.",
    detection: "Select representative tasks for the skill and trace the entry-point instructions through conditional branches and linked references. Identify the exact steps each task requires; verify whether they can be located at the point of use and are actually followed in a controlled run. Distinguish unreadable routing from a long but well-indexed reference whose relevant sections are reliably retrieved.",
    recommendations: "A concise entry-point decision path and discoverable task-scoped references may improve reliability. Keep genuinely unconditional requirements visible, retain sufficient local context for each branch, and evaluate any split against retrieval behavior and maintenance overhead rather than maximizing the number of files.",
    exceptions: "Long instructions can be justified when each section is needed together, the host can reliably retrieve them, or the workflow is inherently sequential. Length or token count alone is not evidence of an engineering defect.",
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
