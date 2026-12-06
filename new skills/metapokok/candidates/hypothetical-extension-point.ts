import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "hypothetical-extension-point",
    name: "Hypothetical Extension Point",
    summary: "A configurable seam exists only for imagined future replacements.",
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
    problem: "Interfaces, factories, adapter registries or plugin hooks were introduced even though there is no credible second implementation or actual variation to isolate.",
    consequences: "The codebase carries extra interfaces, forwarding code and change paths for unused flexibility.",
    detection: "Identify concrete producers and consumers of the seam; ask what present requirement or test substitute needs it and whether removing it simplifies the system.",
    recommendations: "Inline the unnecessary seam or defer it until a real second adapter or independent variability appears.",
    exceptions: "A production adapter plus a meaningful test substitute, actual feature variants, or an external service contract can justify a seam.",
    supportingPublications: ["matt-pocock-skill-codebase-design"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/codebase-design/DEEPENING.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
