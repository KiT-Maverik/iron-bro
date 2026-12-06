import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "excessive-module-fragmentation",
    name: "Excessive Module Fragmentation",
    summary: "One cohesive behavior is scattered across many tiny modules.",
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
    problem: "Understanding or changing one domain operation requires repeatedly jumping among small wrappers, helpers and files whose separation does not correspond to stable responsibilities.",
    consequences: "Changes and bug fixes spread across call chains; navigation and verification costs increase, especially for coding agents.",
    detection: "Follow a real operation from the caller to its result. Record hops needed to establish invariants, control flow, and error behavior; evaluate whether independent modules earn their boundaries.",
    recommendations: "Group cohesive behavior behind a deeper module with one usable interface; keep internal helpers private as needed.",
    exceptions: "A genuinely independent domain boundary or substitutable dependency justifies a separate module even if the implementation is small.",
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
