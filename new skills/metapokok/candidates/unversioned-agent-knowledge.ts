import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "unversioned-agent-knowledge",
    name: "Unversioned Agent Knowledge",
    summary: "Persistent agent knowledge presents historical facts as current without temporal context.",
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
    problem: "A handoff or agent wiki asserts facts about code, branches or policies without a date or commit, and a later session treats them as live state.",
    consequences: "Outdated assumptions survive across sessions and lead to incorrect edits or duplicate work.",
    detection: "Inspect knowledge entries for code-state claims lacking timestamps or immutable references; check whether follow-up agents revalidate them.",
    remediation: "Date observations, cite commit-specific evidence and require state revalidation before acting.",
    exceptions: "Stable conceptual explanations need not be timestamped like fast-changing branch or implementation facts.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Chief of Staff", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/chief-of-staff/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Handoff", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/handoff/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/in-progress/chief-of-staff/SKILL.md","skills/productivity/handoff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
