import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "project-convention-violation",
    name: "Project Convention Violation",
    summary: "Code or configuration contradicts a currently applicable, documented project constraint that other components or maintainers rely on.",
    source: "ai",
    category: "CDQ",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A change bypasses an authoritative repository boundary, naming contract, dependency rule or other locally binding decision without an approved exception. The issue is not disagreement with a personal style preference: the convention encodes an active constraint relevant to integration, tooling or maintenance.",
    consequences: "When the rule protects integration boundaries or automation assumptions, violating it may create incompatible imports, inconsistent APIs or deployment failures. Even an unenforced maintenance convention can raise review and change costs if consumers legitimately rely on it; the impact depends on what the documented constraint actually protects.",
    detection: "Locate the exact current rule in governing project docs, architecture decisions, package exports or executable checks. Establish its intended scope and rationale, then trace the affected code to a specific contradiction and any approved exception or superseding decision. Compare effective CI/runtime enforcement; avoid treating obsolete or merely advisory guidance as binding.",
    recommendations: "Consider aligning the change with the current documented contract, or explicitly revising that contract when the constraint no longer serves its purpose. Appropriate responses may include clearer scope, automated checks for enforceable boundaries and documented exceptions rather than a mechanical style rewrite.",
    exceptions: "A convention may be obsolete, advisory or superseded; some exceptions are deliberate and documented. A generic code-smell heuristic or a reviewer preference without a current project rule is not evidence of this failure mechanism.",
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
