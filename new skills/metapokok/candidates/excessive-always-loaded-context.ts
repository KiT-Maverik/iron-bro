import type { CandidateSignal } from '../candidate.types.js';

/** Pre-review, pre-dedup proposal. Not registered for database import. */
const candidate = {
    slug: "excessive-always-loaded-context",
    name: "Excessive Always-Loaded Context",
    summary: "Rarely needed reference material is injected into every agent run.",
    source: "ai",
    category: "AIE",
    areas: ["agent-context","agent-skills"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Large agent-instruction headers, global rules or skill descriptions carry branch-specific details that consume context even when irrelevant.",
    consequences: "Routine work loses attention and context budget, sometimes before relevant evidence can be inspected.",
    detection: "Inventory always-loaded text and classify each passage by whether every run needs it or only particular task branches do.",
    remediation: "Keep universal navigation and critical constraints at the top; move conditional references behind precise pointers.",
    exceptions: "A short safety-critical rule or genuinely universal context may merit always-on loading despite token cost.",
    supportingPublications: [
        { type: 'article', title: "Matt Pocock Skills — Writing for Agents", url: "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md" },
    ],
    reporter: null,
} satisfies CandidateSignal;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/productivity/writing-for-agents/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
