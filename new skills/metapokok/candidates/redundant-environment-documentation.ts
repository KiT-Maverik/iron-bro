import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "redundant-environment-documentation",
    name: "Redundant Environment Documentation",
    summary: "Instructions restate information already available in authoritative project configuration.",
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
    problem: "An agent guide duplicates package scripts, CLI help, directory layout or tool configuration as normative text without adding durable rationale.",
    consequences: "Documentation becomes stale, creates conflicting guidance and spends unnecessary context.",
    detection: "Compare agent docs to nearby config or command output and flag copied facts likely to drift when the environment changes.",
    recommendations: "Point to executable sources of truth; retain only non-obvious decisions, caveats and discovery pointers.",
    exceptions: "A cache of hard-to-retrieve facts is justified if the lookup cost or availability is a real constraint.",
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
