import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "leaky-module-boundary",
    name: "Leaky Module Boundary",
    summary: "Consumers depend on another module's private implementation details.",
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
    problem: "Other packages or callers import internal paths, manipulate internal state, or rely on undocumented implementation shapes instead of the module's public interface.",
    consequences: "Internal refactors become breaking changes and invariants cannot be enforced locally.",
    detection: "Look for deep imports and dependencies on private structures; map whether a routine internal refactor would force changes across supposed module boundaries.",
    recommendations: "Expose an appropriate small public interface and enforce the import boundary through package exports or dependency rules.",
    exceptions: "Some internal imports are intentionally permitted within the same module; the issue is crossing an explicitly intended boundary.",
    supportingPublications: ["matt-pocock-skill-codebase-design","matt-pocock-skill-setup-ts-deep-modules"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/codebase-design/DEEPENING.md","skills/in-progress/setup-ts-deep-modules/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
