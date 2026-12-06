import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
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
    remediation: "Move the shared policy and orchestration behind one cohesive interface while leaving genuinely caller-specific decisions outside.",
    exceptions: "Different caller requirements or a deliberately low-level reusable primitive do not automatically warrant a higher-level wrapper.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Improve Codebase Architecture", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/improve-codebase-architecture/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
