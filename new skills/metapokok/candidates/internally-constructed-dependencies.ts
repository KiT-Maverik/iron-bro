import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "internally-constructed-dependencies",
    name: "Internally Constructed Dependencies",
    summary: "A module hardwires dependencies it should receive or isolate.",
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
    problem: "Business logic constructs concrete gateways, clocks, filesystems or clients itself, preventing alternative adapters and focused behavioral tests.",
    consequences: "Tests require global monkey-patching or real external systems and implementation replacement requires touching core logic.",
    detection: "Locate direct construction of external dependencies inside reusable domain logic; determine whether tests or another environment need substitution at that seam.",
    remediation: "Inject genuinely variable dependencies through a small interface, separating policy from environment-specific adapters.",
    exceptions: "A local immutable helper or concrete implementation with no realistic variation need not be injected.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Codebase Design", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Test-Driven Development", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/tdd/mocking.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
