import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "excessive-module-fragmentation",
    name: "Excessive Module Fragmentation",
    summary: "One cohesive operation is divided among so many tightly coupled helper modules that understanding or changing it requires repeated cross-file navigation without independent boundaries.",
    source: "ai",
    category: "MNT",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Related logic, state and failure handling are spread across tiny modules that mostly depend on each other and have no stable independent contract. A developer or agent must reconstruct the entire call graph to understand one operation; splitting has not isolated actual sources of variation or reusable responsibilities. The problem is excessive coupling and dispersed decisions, not the number of files itself.",
    consequences: "When tightly coupled fragments must change together, seemingly local requirements cause scattered edits, integration regressions and repeated navigation for reviewers. New developers or agents can overlook a dependency or a second location where the same invariant is enforced.",
    detection: "Trace one representative operation through its entry point, state transitions, validation and error handling. Identify the files where a single domain invariant must be understood or modified and inspect whether the divisions correspond to reusable stable seams or merely pass dependencies along. Compare the cost of following and testing the operation with the benefit of each separation, avoiding line-count heuristics.",
    recommendations: "Consider concentrating cohesive behavior behind a smaller public surface while retaining private helpers where they aid local reasoning. Evaluate actual dependency direction, testability and legitimate deployment boundaries before combining files; deeper modules are an option, not a mandatory rewrite.",
    exceptions: "Small independently owned modules, pure functions with genuine reuse, separate deployment or security boundaries and stable extension interfaces can be valid despite their size. A long call chain is not problematic when each component hides meaningful complexity.",
    supportingPublications: ["matt-pocock-skill-improve-codebase-architecture"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
