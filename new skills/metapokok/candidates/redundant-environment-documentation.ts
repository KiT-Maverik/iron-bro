import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "redundant-environment-documentation",
    name: "Redundant Environment Documentation",
    summary: "Agent instructions duplicate frequently changing facts already maintained in executable configuration, creating a second stale-prone authority without adding useful project rationale.",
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
    problem: "A steering file copies package scripts, command flags, dependency versions, repository layout or environment details that a deployed agent can reliably inspect from the current project. When the copied facts drift from package.json, CLI help or configuration, the instruction document can override the actual source of truth. The problem is a redundant mutable cache, not every form of documentation.",
    consequences: "Conflicting descriptions can send agents to obsolete commands, file paths or config settings and cause repeated failed operations. Even correct duplicates can create change coordination overhead and consume context that could be reserved for project-specific rules.",
    detection: "Select specific operational claims from the always-loaded or linked agent docs and locate their current authoritative configuration or command output. Compare values and assess how often changes update one without the other. Reproduce a representative agent task to see which source it obeys and whether an inexpensive current lookup is available; exclude reasoning, non-obvious conventions or high-cost/offline facts that the environment does not encode.",
    recommendations: "Prefer a concise discovery pointer to executable scripts, effective configuration and CLI help where those resources are reliably accessible. Retain durable rationale, safety caveats, hard-to-retrieve external facts and explicit environment differences where they materially help execution.",
    exceptions: "Offline agents, expensive remote lookups and deliberately pinned reproducible environments can justify an accurate cached reference. A tutorial or human onboarding guide is not automatically an agent steering problem merely because it explains a command.",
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
