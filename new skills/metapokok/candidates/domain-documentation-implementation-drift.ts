import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "domain-documentation-implementation-drift",
    name: "Published Documentation Disagrees With Implemented Behavior",
    summary: "Current published documentation describes domain models, commands, APIs or configuration behavior contradicted by executable code.",
    source: "ai",
    category: "MNT",
    areas: ["documentation","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Glossary definitions or domain relationships state constraints that the system's types, APIs or transaction logic no longer follow. A glossary, README, CLI example or configuration guide may retain outdated rules, flags, environment variables or endpoints after implementation changes. The failure is a concrete discrepancy between a current claim and the actual contract, not a wording preference.",
    consequences: "Readers and agents can implement incorrect business rules, invoke commands that do not exist, configure failed deployments or design against an inaccurate public interface.",
    detection: "Trace significant glossary claims into actual code paths and test edge cases where the two disagree. Compare a specific current documented claim with source, schemas, CLI help or an actual safely executed workflow; record both locations, trace generated documentation to its source and distinguish clearly versioned or proposed material.",
    recommendations: "Resolve the discrepancy against the intended contract, considering whether code or documentation is authoritative, and maintain executable documentation examples or focused smoke tests where useful.",
    exceptions: "Clearly versioned, historical, proposed or future-state documentation may legitimately differ from current mainline behavior when the scope is explicit.",
    supportingPublications: [
    "matt-pocock-skill-domain-modeling",
    "awesome-copilot-docs"
],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/domain-modeling/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
