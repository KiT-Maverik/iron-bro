import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "partial-requirement-implementation",
    name: "Partial Requirement Implementation",
    summary: "Implemented code satisfies only part of a stated requirement.",
    source: "ai",
    category: "CRS",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The proposed change provides some feature behavior but omits required cases, interfaces or acceptance criteria from an available spec.",
    consequences: "The feature is marked complete despite missing promised behavior.",
    detection: "Compare each specific requirement and acceptance criterion to the diff, behavior and tests; record only demonstrable gaps.",
    recommendations: "Complete the missing requirements or explicitly negotiate a revised, narrowed scope.",
    exceptions: "Cannot assess this without a valid specification; aspirational notes are not hard acceptance requirements.",
    supportingPublications: ["matt-pocock-skill-code-review"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
