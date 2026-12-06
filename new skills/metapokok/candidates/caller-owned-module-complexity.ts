import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "caller-owned-module-complexity",
    name: "Caller-Owned Module Complexity",
    summary: "Callers repeatedly implement orchestration that their module should own.",
    source: "ai",
    category: "ARC",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A module returns low-level pieces or exposes operations that require every caller to rebuild the same invariant, operation ordering, or policy.",
    consequences: "Behavioral changes demand coordinated edits across callers and produce inconsistent edge-case handling.",
    detection: "Compare multiple callers' assembly code and check whether duplicated orchestration is intrinsic to the module's responsibility.",
    recommendations: "Move the shared policy and orchestration behind one cohesive interface while leaving genuinely caller-specific decisions outside.",
    exceptions: "Different caller requirements or a deliberately low-level reusable primitive do not automatically warrant a higher-level wrapper.",
    supportingPublications: ["matt-pocock-skill-codebase-design","matt-pocock-skill-improve-codebase-architecture"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
