import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "unrequested-functionality",
    name: "Unrequested Functionality",
    summary: "A change introduces independently testable behavior or dependencies outside the accepted scope without a supporting requirement or necessary compatibility rationale.",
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
    problem: "A feature diff expands a public interface, adds business rules or carries speculative infrastructure unrelated to the user-authorized task. Unlike a small implementation detail, the added behavior creates a separately maintained product obligation or integration surface that stakeholders did not agree to review.",
    consequences: "If unsupported behavior ships, reviewers may overlook its security, operational or compatibility effects because it falls outside the planned acceptance tests. Future owners inherit maintenance and regression risk for a feature whose intended users and contract are unclear, even if the extra code appears harmless initially.",
    detection: "Identify the task's current specification, decision record and related compatibility constraints. Map the diff's observable behaviors, new dependencies and public interfaces to those accepted requirements; isolate additions with no causal necessity for implementing them. Confirm whether an explicit change request, unavoidable prerequisite or adjacent security/compatibility requirement authorizes the extra work.",
    recommendations: "Discuss separating optional behavior into an explicit proposal or reducing the scope to what is required. Where additional work is necessary, document the dependency on the approved requirement and ensure the affected behavior has a reviewed acceptance basis.",
    exceptions: "Necessary cleanup, compatibility fixes, security precautions and small prerequisites can legitimately be in scope without being enumerated line by line. A changed implementation strategy is not new functionality when it preserves the agreed external behavior.",
    supportingPublications: ["matt-pocock-skill-code-review","matt-pocock-skill-tdd"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/code-review/SKILL.md","skills/engineering/tdd/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
