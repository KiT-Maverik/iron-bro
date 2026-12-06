import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "lossy-agent-handoff",
    name: "Lossy Agent Handoff",
    summary: "Agent handoffs omit decisions or pointers necessary to resume work safely.",
    source: "ai",
    category: "AIE",
    areas: ["agent-workflows","agent-context"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "State is carried only in an expiring conversation or copied vaguely into a summary, without links to specifications, current branches, unresolved questions and authoritative artifacts.",
    consequences: "Agents repeat discovery, contradict prior decisions, or continue from obsolete code state.",
    detection: "Inspect the handoff and subsequent work; identify decisions or dependencies the next agent cannot reconstruct without guessing.",
    remediation: "Record concise goal and remaining decisions with links to durable artifacts; timestamp transient facts and revalidate live state.",
    exceptions: "A short stateless task needs little handoff; do not duplicate a specification already linked and accessible.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Handoff", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/handoff/SKILL.md" },
        { type: 'article', title: "Matt Pocock Skills — Chief of Staff", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/chief-of-staff/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/handoff/SKILL.md","skills/in-progress/chief-of-staff/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
